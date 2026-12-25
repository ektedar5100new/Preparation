// Every animation must end on the answer stated in the card, use real code labels, and show every step.
import { problems, parseCode } from '../src/data/index.ts'
import { trace } from '../src/viz/index.ts'
let bad = 0, frames = 0
for (const p of problems) {
  const err = []
  try {
    const t = trace(p.id); frames += t.frames.length
    const got = p.id === 70 || typeof t.result !== 'string' ? JSON.stringify(t.result) : t.result
    if (![p.ex[1], p.ex[1].replace(/^"|"$/g, '')].includes(got)) err.push(`result ${got}, card says ${p.ex[1]}`)
    const L = new Set(parseCode(p.code).lines.map(l => l.label).filter(Boolean))
    for (const f of t.frames) for (const c of f.c) if (!L.has(c)) err.push('unknown label ' + c)
    const S = new Set(t.frames.map(f => f.s)); p.steps.forEach((_, i) => { if (!S.has(i + 1)) err.push(`step ${i + 1} never shown`) })
    for (const s of S) if (s < 1 || s > p.steps.length) err.push('bad step ' + s)
    if (t.frames.length > 60) err.push('long ' + t.frames.length)
  } catch (e) { err.push(e.stack.split('\n').slice(0, 3).join(' ')) }
  if (err.length) { bad++; console.log(p.id, p.name, [...new Set(err)]) }
}
console.log(`${75 - bad} of 75 animations agree with their question, ${frames} frames`)
process.exit(bad ? 1 : 0)
