// The system design and OS animations: the sums must be right, every step must be shown, and nothing may be cut off or lie on top of text.
import assert from 'node:assert/strict'
import { learnQuestions, sections } from '../src/learn/index.ts'
import { jobs, plan, refs, replace, safeOrder, seek, table, PAGE } from '../src/learn/os.ts'
import { base62 } from '../src/learn/sd-cases.ts'
import { H, W, fit, packW } from '../src/learn/scene.ts'

// textbook answers, worked out by hand
assert.deepEqual([0, 1, 2, 3].map(m => plan(m).avg), [4, 3.25, 4.5, 4.25]) // waits: 0 4 6 6, 0 7 3 3, 6 6 2 4, 0 4 8 5
assert.deepEqual([0, 1, 2].map(m => replace(m).filter(f => !f.hit).length), [10, 9, 7])
assert.deepEqual([0, 1, 2, 3].map(m => seek(m).total), [640, 236, 331, 382])
assert.deepEqual(safeOrder().order, [1, 3, 4, 0, 2])
assert.equal(table[Math.floor(9 / PAGE)] * PAGE + 9 % PAGE, 29)
assert.equal([...base62(125_000_000)].reduce((n, c) => n * 62 + '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(c), 0), 125_000_000)
assert.equal(jobs.reduce((t, j) => t + j.burst, 0), 11); assert.equal(refs.length, 13)

let bad = 0, frames = 0, scenes = 0
const verbose = process.argv.includes('-v')
const width = (t, fs) => [...t].reduce((n, c) => n + (/[ilj.,:;'’| ]/.test(c) ? .3 : /[mwMW→−]/.test(c) ? .85 : /[A-Z0-9₹%]/.test(c) ? .62 : .52), 0) * fs
/** The rectangle each word covers. */
const words = i => {
  const at = (x, y, t, fs, a = 'm') => { const w = width(t, fs); return { id: i.id, t, x: a === 's' ? x : a === 'e' ? x - w : x - w / 2, y: y - fs * .55, w, h: fs * 1.1 } }
  const z = i.z ?? 1
  if (i.k === 'node') return [...(i.t ? [at(i.x, i.y + 25 * z + 13, i.t, 14)] : []), ...(i.sub ? [at(i.x, i.y + 25 * z + 30, i.sub, 13)] : [])]
  if (i.k === 'text') return [at(i.x, i.y, i.t, i.fs ?? 15, i.at)]
  if (i.k === 'box') return [...(i.t ? [at(i.x + i.w / 2, i.y + i.h / 2, i.t, fit(i))] : []), ...(i.cap ? [at(i.x + i.w / 2, i.y - 10, i.cap, 13)] : [])]
  if (i.k === 'bar') return i.t ? [at(i.x + i.w / 2, i.y + 25, i.t, 13)] : []
  if (i.k === 'pack') { if (i.soak) return []; const [x, y] = i.path.at(-1), w = packW(i.t); return [{ id: i.id, t: i.t, x: x - w / 2, y: y - 11, w, h: 22 }] }
  return []
}
const face = i => i.k === 'node' ? [{ id: i.id, t: `[${i.icon}]`, x: i.x - 22 * (i.z ?? 1), y: i.y - 22 * (i.z ?? 1), w: 44 * (i.z ?? 1), h: 44 * (i.z ?? 1) }] : []
const hit = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 3 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 3
function look(name, shots, steps) {
  const err = new Set(); scenes++; frames += shots.length
  shots.forEach((f, n) => {
    if (f.s < 1 || f.s > steps.length) err.add(`frame ${n}: step ${f.s}`)
    if (/undefined|NaN|null/.test(f.note + JSON.stringify(f.items.map(i => i.t ?? '')))) err.add(`frame ${n}: odd text`)
    if (f.note.length > 215) err.add(`frame ${n}: note has ${f.note.length} letters`)
    const W2 = f.items.flatMap(words), F = f.items.flatMap(face)
    for (const w of [...W2, ...F]) if (w.x < -2 || w.y < -4 || w.x + w.w > W + 2 || w.y + w.h > H + 2) err.add(`frame ${n}: “${w.t}” leaves the picture`)
    for (const i of f.items) if (i.k === 'box' && i.t) { if (fit(i) < 11) err.add(`frame ${n}: “${i.t}” would be too small`); else if (width(i.t, fit(i)) > i.w + 1) err.add(`frame ${n}: “${i.t}” is wider than its box`) }
    W2.forEach((a, k) => { for (const b of W2.slice(k + 1)) if (hit(a, b)) err.add(`frame ${n}: “${a.t}” on “${b.t}”`) })
    for (const w of W2) for (const b of f.items) if (b.k === 'box' && !b.clear && w.id !== b.id && hit(w, b) && !(w.x >= b.x - 1 && w.y >= b.y - 1 && w.x + w.w <= b.x + b.w + 1 && w.y + w.h <= b.y + b.h + 1)) err.add(`frame ${n}: “${w.t}” crosses the edge of box ${b.id}`)
    for (const w of W2) for (const c of F) if (w.id !== c.id && hit(w, c)) err.add(`frame ${n}: “${w.t}” on ${c.t} ${c.id}`)
    F.forEach((a, k) => { for (const b of F.slice(k + 1)) if (hit(a, b)) err.add(`frame ${n}: ${a.id} on ${b.id}`) })
  })
  if (shots.length < 4 || shots.length > 24) err.add(`${shots.length} frames`)
  if (err.size) { bad++; console.log(`${name}\n  ${[...err].slice(0, verbose ? 99 : 8).join('\n  ')}`) }
}
for (const s of Object.values(sections)) look(`${s.name}: opening`, s.open.scene(), s.open.steps)
for (const q of learnQuestions) {
  const seen = new Set()
  for (const m of (q.modes ?? ['']).keys()) { const shots = q.scene(m); shots.forEach(f => seen.add(f.s)); look(`${q.name}${q.modes ? `: ${q.modes[m]}` : ''}`, shots, q.steps) }
  const e = q.steps.map((_, i) => i + 1).filter(i => !seen.has(i)); if (e.length) { bad++; console.log(q.name, 'never shows step', e) }
  for (const [ask, ...o] of q.quiz) if (o.length < 4 || new Set(o).size !== o.length) { bad++; console.log(q.name, 'quiz', ask) }
  if (q.table?.some(r => r.length !== q.table[0].length)) { bad++; console.log(q.name, 'table') }
}
if (new Set(learnQuestions.map(q => q.slug)).size !== learnQuestions.length) { bad++; console.log('two questions share an address') }
console.log(`${learnQuestions.length} questions, ${scenes} animations, ${frames} frames, ${bad} problems`)
process.exit(bad ? 1 : 0)
