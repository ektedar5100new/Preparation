// Every animation must end on the answer stated in the card, use real code labels, and show every step.
import { problems, sorts, parseCode } from '../src/data/index.ts'
import { refuse, shuffled } from '../src/sort/algos.ts'
import { trace } from '../src/viz/index.ts'
import { follow } from '../src/viz/track.ts'
let bad = 0, frames = 0
const labels = p => new Set(parseCode(p.code).lines.map(l => l.label).filter(Boolean))
for (const p of [...problems, ...sorts]) {
  const err = []
  try {
    const t = trace(p.id); frames += t.frames.length
    const got = p.id === 70 || typeof t.result !== 'string' ? JSON.stringify(t.result) : t.result
    if (![p.ex[1], p.ex[1].replace(/^"|"$/g, '')].includes(got)) err.push(`result ${got}, card says ${p.ex[1]}`)
    const L = labels(p)
    for (const f of t.frames) for (const c of f.c) if (!L.has(c)) err.push('unknown label ' + c)
    const S = new Set(t.frames.map(f => f.s)); p.steps.forEach((_, i) => { if (!S.has(i + 1)) err.push(`step ${i + 1} never shown`) })
    for (const s of S) if (s < 1 || s > p.steps.length) err.push('bad step ' + s)
    if (t.frames.length > (p.id > 200 ? 75 : 60)) err.push('long ' + t.frames.length)
    // an item may never be in two places at once
    follow(t.frames).forEach((f, i) => f.forEach(x => { const k = Object.values(x.key); if (new Set(k).size !== k.length) err.push('twin item in frame ' + i) }))
  } catch (e) { err.push(e.stack.split('\n').slice(0, 3).join(' ')) }
  if (err.length) { bad++; console.log(p.id, p.name, [...new Set(err)]) }
}
// Visitors can type their own numbers, so every sort must also be right on random input.
let runs = 0
for (const p of sorts) {
  const L = labels(p), err = new Set()
  for (let i = 0; i < 300; i++) {
    const n = p.id === 219 ? [4, 8][i % 2] : 3 + i % 8, a = i === 0 && !refuse(p.id, [5, 5, 5, 5]) ? [5, 5, 5, 5] : i === 1 && !refuse(p.id, [1, 2, 3, 4]) ? [1, 2, 3, 4] : shuffled(p.id, n), want = JSON.stringify([...a].sort((x, y) => x - y)), t = trace(p.id, a); runs++
    if (JSON.stringify(t.result) !== want) err.add(`wrong on ${a}`)
    for (const f of t.frames) {
      for (const c of f.c) if (!L.has(c)) err.add('unknown label ' + c)
      if (f.s < 1 || f.s > p.steps.length) err.add('bad step ' + f.s)
      if (/undefined|NaN/.test(f.note)) err.add(`odd note "${f.note}" on ${a}`)
      for (const b of f.p) if (b.k === 'bars' && JSON.stringify([...b.v].sort((x, y) => x - y)) !== want) err.add(`lost a number on ${a}`)
    }
  }
  if (err.size) { bad++; console.log(p.id, p.name, [...err].slice(0, 5)) }
}
const all = problems.length + sorts.length
console.log(`${all - bad} of ${all} animations agree with their question, ${frames} frames, ${runs} random sorts`)
process.exit(bad ? 1 : 0)
