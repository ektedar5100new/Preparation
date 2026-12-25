/// <reference lib="webworker" />
export {}
// Loads Clang once, then turns C++ source into a wasm program.
const ctx = globalThis as unknown as { dsaFetch: (u: URL) => Promise<Response>; postMessage(m: unknown): void; onmessage: ((e: MessageEvent<{ base: string; source: string }>) => void) | null }
const names: Record<string, string> = { 'llvm.core.wasm': 'core.bin', 'llvm.core2.wasm': 'core2.bin', 'llvm.core3.wasm': 'core3.bin', 'llvm.core4.wasm': 'core4.bin', 'llvm-resources.tar': 'usr.bin' }
type Clang = { runClang: (a: string[], f: object, o: object) => Promise<Record<string, unknown>> }
let clang: Promise<Clang> | null = null
let loaded = 0

function load(base: string): Promise<Clang> {
  ctx.dsaFetch = async url => {
    const name = url.pathname.split('/').pop()!
    const res = await fetch(base + names[name])
    if (!res.ok || !res.body) throw new Error('compiler-missing')
    const counted = res.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(c, ctl) { loaded += c.length; ctx.postMessage({ type: 'progress', loaded }); ctl.enqueue(c) },
    }))
    const plain = counted.pipeThrough(new DecompressionStream('gzip') as unknown as TransformStream<Uint8Array, Uint8Array>)
    return new Response(plain as BodyInit, { headers: { 'content-type': name.endsWith('.wasm') ? 'application/wasm' : 'application/x-tar' } })
  }
  return import(/* @vite-ignore */ base + 'clang.js')
}

ctx.onmessage = async ({ data }) => {
  let log = ''
  const dec = new TextDecoder()
  const sink = (b: Uint8Array | null) => { if (b) log += dec.decode(b, { stream: true }) }
  try {
    clang ??= load(data.base)
    const { runClang } = await clang
    const out = await runClang(
      ['clang++', '-std=c++17', '-O0', '-fno-exceptions', '-fsanitize=null,bounds,integer-divide-by-zero', '-fsanitize-trap=all', '-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_EXTENSIVE', '-fno-color-diagnostics', '-w', '-I.', 'main.cpp', '-o', 'main.wasm'],
      { 'main.cpp': data.source, bits: { 'stdc++.h': '#include <algorithm>\n#include <iostream>\n#include <vector>\n' } },
      { stdout: sink, stderr: sink, fetchProgress: () => { } },
    )
    ctx.postMessage({ type: 'done', wasm: out['main.wasm'] })
  } catch (e) {
    if (log) ctx.postMessage({ type: 'error', log })
    else { clang = null; loaded = 0; ctx.postMessage({ type: 'broken', log: String((e as Error)?.message ?? e) }) }
  }
}
