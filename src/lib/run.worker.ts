/// <reference lib="webworker" />
export {}
// Runs one compiled program with the small part of WASI it needs. The page kills this worker on a timeout.
const ctx = globalThis as unknown as { postMessage(m: unknown): void; onmessage: ((e: MessageEvent<Uint8Array<ArrayBuffer>>) => void) | null }
ctx.onmessage = async ({ data }) => {
  let mem: WebAssembly.Memory, out = ''
  const dec = new TextDecoder(), v = () => new DataView(mem.buffer)
  class Exit { code: number; constructor(c: number) { this.code = c } }
  const zero2 = (a: number, b: number) => { v().setUint32(a, 0, true); v().setUint32(b, 0, true); return 0 }
  const known: Record<string, (...a: never[]) => number> = {
    fd_write(_fd: number, iov: number, n: number, res: number) {
      let t = 0
      for (let i = 0; i < n; i++) { const p = v().getUint32(iov + 8 * i, true), l = v().getUint32(iov + 8 * i + 4, true); if (out.length < 2e5) out += dec.decode(new Uint8Array(mem.buffer, p, l), { stream: true }); t += l }
      v().setUint32(res, t, true); return 0
    },
    proc_exit(c: number) { throw new Exit(c) },
    environ_sizes_get: zero2 as never, args_sizes_get: zero2 as never,
    environ_get: () => 0, args_get: () => 0, fd_close: () => 0,
    fd_prestat_get: () => 8,
    clock_time_get(_i: number, _p: bigint, r: number) { v().setBigUint64(r, BigInt(Date.now()) * 1000000n, true); return 0 },
    random_get(p: number, n: number) { crypto.getRandomValues(new Uint8Array(mem.buffer, p, n)); return 0 },
    fd_fdstat_get(_f: number, p: number) { new Uint8Array(mem.buffer, p, 24).fill(0); v().setUint8(p, 2); return 0 },
  } as never
  try {
    const mod = await WebAssembly.compile(data), wasi: Record<string, unknown> = {}
    for (const i of WebAssembly.Module.imports(mod)) wasi[i.name] = known[i.name] ?? (() => 52)
    const inst = await WebAssembly.instantiate(mod, { wasi_snapshot_preview1: wasi } as WebAssembly.Imports)
    mem = inst.exports.memory as WebAssembly.Memory
    try { (inst.exports._start as () => void)() } catch (e) { if (!(e instanceof Exit)) throw e; if (e.code) { ctx.postMessage({ out, crash: `The program stopped with code ${e.code}.` }); return } }
    ctx.postMessage({ out })
  } catch (e) { ctx.postMessage({ out, crash: String((e as Error).message ?? e) }) }
}
