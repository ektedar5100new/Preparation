// Packs Clang (from the @yowasp/clang npm package) into public/cpp so the browser can compile C++.
// The wasm is gzipped and headers no question needs are dropped: about 104 MB becomes about 25 MB.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const gen = join(root, 'node_modules/@yowasp/clang/gen'), out = join(root, 'public/cpp')
if (!existsSync(gen)) { console.log('compiler package not installed, skipping'); process.exit(0) }
mkdirSync(out, { recursive: true })

const keepTop = /^include\/(__std|float\.h|inttypes\.h|iso646\.h|limits\.h|std|tgmath|unwind|varargs|module\.modulemap)/
const drop = n => {
  if (n.includes('/__cxx03/') || n.endsWith('.so') || n.includes('/experimental/')) return true
  if (/^include\/[^/]+$/.test(n)) return !keepTop.test(n)
  if (/^include\/(cuda_wrappers|hlsl|openmp_wrappers|ppc_wrappers|sanitizer|fuzzer|orc|profile|xray|llvm_\w+|zos_wrappers)\//.test(n)) return true
  return /lib\/wasm32-wasip(1-threads|2)\//.test(n)
}
const tar = readFileSync(join(gen, 'llvm-resources.tar')), parts = []
for (let o = 0; o < tar.length;) {
  const name = tar.toString('utf8', o, o + 100).replace(/\0.*$/s, '')
  if (!name) break
  const size = parseInt(tar.toString('utf8', o + 124, o + 136), 8) || 0, end = o + 512 + Math.ceil(size / 512) * 512
  const dir = tar[o + 156] === 53
  if (dir || !drop(name)) parts.push(tar.subarray(o, end))
  o = end
}
parts.push(Buffer.alloc(1024))
const files = { 'usr.bin': Buffer.concat(parts) }
for (const n of ['core', 'core2', 'core3', 'core4']) files[n + '.bin'] = readFileSync(join(gen, `llvm.${n}.wasm`))
let sum = 0
for (const [n, b] of Object.entries(files)) { const z = gzipSync(b, { level: 9 }); sum += z.length; writeFileSync(join(out, n), z); console.log(n, (z.length / 1e6).toFixed(2) + ' MB') }
const js = readFileSync(join(gen, 'bundle.js'), 'utf8')
const patched = js.replace('let fetchFn = fetch_default;', 'let fetchFn = globalThis.dsaFetch;').replace('fetch_default(input, init)', 'globalThis.dsaFetch(input, init)')
if (patched === js) throw Error('bundle.js changed, update the patch')
writeFileSync(join(out, 'clang.js'), patched)
console.log('total', (sum / 1e6).toFixed(1) + ' MB in public/cpp')
