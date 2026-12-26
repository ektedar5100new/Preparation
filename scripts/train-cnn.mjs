// Trains the digit network on digits that a program draws, and writes its weights to src/ml/digits.ts. Takes about half a minute.
import { writeFileSync } from 'node:fs'
import { F1, F2, SIDE, paint, read, scribble } from '../src/ml/cnn.ts'
import { argmax, gauss, rng } from '../src/ml/math.ts'

const r = rng(42), w = { c1: [], b1: [], c2: [], b2: [], d: [], bd: [] }, sizes = { c1: F1 * 25, b1: F1, c2: F2 * 54, b2: F2, d: 1080, bd: 10 }, start = { c1: .28, b1: 0, c2: .19, b2: 0, d: .1, bd: 0 }
for (const k in sizes) w[k] = Float64Array.from({ length: sizes[k] }, () => gauss(r) * start[k])
const like = () => Object.fromEntries(Object.entries(sizes).map(([k, n]) => [k, new Float64Array(n)])), m = like(), v = like()
const sample = q => { const y = Math.floor(q() * 10), img = paint(scribble(y, q, .6 + q() * 1.7), 1.3 + q() * 1.6); return [img, y] }

function back(g, img, y) {
  const a = read(w, img), dz = a.prob.map((p, i) => p - +(i === y)), dp2 = new Float64Array(108), dc2 = new Float64Array(F2 * 36), dp1 = new Float64Array(F1 * 64)
  for (let o = 0; o < 10; o++) { g.bd[o] += dz[o]; for (let i = 0; i < 108; i++) { g.d[o * 108 + i] += dz[o] * a.p2[i]; dp2[i] += dz[o] * w.d[o * 108 + i] } }
  for (let f = 0; f < F2; f++) for (let y2 = 0; y2 < 3; y2++) for (let x = 0; x < 3; x++) { const o = f * 36 + y2 * 12 + x * 2, best = [o, o + 1, o + 6, o + 7].reduce((p, q) => a.c2[q] > a.c2[p] ? q : p); if (a.c2[best] > 0) dc2[best] = dp2[f * 9 + y2 * 3 + x] }
  for (let f = 0; f < F2; f++) for (let y2 = 0; y2 < 6; y2++) for (let x = 0; x < 6; x++) { const e = dc2[f * 36 + y2 * 6 + x]; if (!e) continue; g.b2[f] += e; for (let c = 0; c < F1; c++) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const p = c * 64 + (y2 + j) * 8 + x + i, k = f * 54 + c * 9 + j * 3 + i; g.c2[k] += e * a.p1[p]; dp1[p] += e * w.c2[k] } }
  for (let f = 0; f < F1; f++) for (let y2 = 0; y2 < 8; y2++) for (let x = 0; x < 8; x++) {
    const e = dp1[f * 64 + y2 * 8 + x], o = y2 * 32 + x * 2, best = [o, o + 1, o + 16, o + 17].reduce((p, q) => a.c1[f * 256 + q] > a.c1[f * 256 + p] ? q : p); if (!e || a.c1[f * 256 + best] <= 0) continue
    const by = best >> 4, bx = best & 15; g.b1[f] += e; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) g.c1[f * 25 + j * 5 + i] += e * img[(by + j) * SIDE + bx + i]
  }
  return -Math.log(Math.max(1e-9, a.prob[y]))
}
const test = Array.from({ length: 3000 }, (() => { const q = rng(777); return () => sample(q) })()), score = x => test.filter(([i, y]) => argmax(read(x, i).prob) === y).length / test.length
const STEPS = 2600, BATCH = 32
for (let t = 1, avg = 2.3; t <= STEPS; t++) {
  const g = like(); let L = 0; for (let b = 0; b < BATCH; b++) L += back(g, ...sample(r))
  avg += (L / BATCH - avg) * .02; const rate = .003 * (1 - .95 * t / STEPS)
  for (const k in sizes) for (let i = 0; i < sizes[k]; i++) { const e = g[k][i] / BATCH + (k.startsWith('b') ? 0 : 1e-4 * w[k][i]); m[k][i] = .9 * m[k][i] + .1 * e; v[k][i] = .999 * v[k][i] + .001 * e * e; w[k][i] -= rate * (m[k][i] / (1 - .9 ** t)) / (Math.sqrt(v[k][i] / (1 - .999 ** t)) + 1e-8) }
  if (t % 650 === 0) console.log(t, 'loss', avg.toFixed(3))
}
const small = Object.fromEntries(Object.entries(w).map(([k, a]) => [k, [...a].map(x => +x.toFixed(2))])), final = score(small)
writeFileSync(new URL('../src/ml/digits.ts', import.meta.url), `// Written by scripts/train-cnn.mjs. ${Object.values(sizes).reduce((a, b) => a + b)} trained numbers.\nimport type { Weights } from './cnn.ts'\nexport const LEARNED = ${STEPS * BATCH}, RIGHT = ${final.toFixed(3)}\nexport const weights: Weights = ${JSON.stringify(small).replace(/"/g, '').replace(/-?0\.(\d)/g, (s, d) => (s[0] === '-' ? '-.' : '.') + d)}\n`)
console.log('rounded to two decimals:', final)
