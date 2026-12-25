import { useEffect, useMemo, useRef, useState } from 'react'
import { byTopic, families, topicOf } from '../data'
import { Diff, Mark, Toon } from '../components/bits'
import type { Player } from '../components/Stage'
import { statusOf, useProgress } from '../lib/store'
import { tone } from '../lib/ui'
import { refuse, shuffled, sortById, sorts, type Sort } from './algos'
import { field, racers, shapes, ticks, type Shape } from './race'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Several sorts work on the same numbers at the same pace: one compare or one write per tick. */
function Race() {
  const [on, setOn] = useState([201, 202, 203, 204, 205, 206]), [shape, setShape] = useState<Shape>('random'), [nums, setNums] = useState(() => field('random')), [t, setT] = useState(0), [go, setGo] = useState(false), [speed, setSpeed] = useState(1)
  const lanes = useMemo(() => on.map(id => ({ id, f: ticks(id, nums) })), [on, nums]), end = Math.max(0, ...lanes.map(l => l.f.length - 1)), clock = useRef(0)
  const order = [...lanes].sort((a, b) => a.f.length - b.f.length), over = t >= end && end > 0
  useEffect(() => {
    if (!go) return
    let raf = 0, last = performance.now(); clock.current = t
    // reduced motion: the same race in a few still pictures
    const step = (now: number) => { const dt = Math.min(100, now - last); if (!calm() || now - last > 500) { last = now; clock.current = Math.min(end, clock.current + (calm() ? end / 6 : dt * .06 * speed)); setT(Math.floor(clock.current)) } if (clock.current < end) raf = requestAnimationFrame(step); else setGo(false) }
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf)
  }, [go, speed, end])
  const reset = () => { setGo(false); setT(0) }
  const fresh = (s: Shape) => { setShape(s); setNums(field(s)); reset() }
  const flip = (id: number) => { setOn(o => o.includes(id) ? o.filter(x => x !== id) : [...o, id].sort((a, b) => a - b)); reset() }
  const top = Math.max(...nums)
  return <div className="race"><div className="titleRow"><h2>Sorting race</h2><div className="row"><label className="pick">Numbers<select id="race-shape" value={shape} onChange={e => fresh(e.target.value as Shape)}>{Object.entries(shapes).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
    <label className="pick">Speed<select id="race-speed" value={speed} onChange={e => setSpeed(+e.target.value)}>{[.5, 1, 2, 4].map(s => <option key={s} value={s}>{s}×</option>)}</select></label></div></div>
    <p className="small">Everyone gets the same {nums.length} numbers. One compare costs one step, and so does one write. Fewer steps wins.</p>
    <div className="racers" role="group" aria-label="Choose the racers">{racers.map(id => <button key={id} aria-pressed={on.includes(id)} className={on.includes(id) ? 'on' : ''} onClick={() => flip(id)}>{sortById[id].name.replace(/ Sort$/, '')}</button>)}</div>
    {!lanes.length && <p className="nothing">Choose at least one racer.</p>}
    <div className="lanes">{lanes.map(({ id, f }) => {
      const at = Math.min(t, f.length - 1), k = f[at], fin = at === f.length - 1, place = order.findIndex(o => o.f.length === f.length) + 1
      return <div key={id} className={`lane ${fin ? 'fin' : ''}`}><div><a href={`#q-${sortById[id].slug}`}>{sortById[id].name}</a><span>{fin ? `${place}${['st', 'nd', 'rd'][place - 1] ?? 'th'} place, ` : ''}{at} steps</span></div>
        <svg viewBox={`0 0 ${nums.length * 10} 100`} preserveAspectRatio="none" role="img" aria-label={`${sortById[id].name}: ${fin ? 'finished' : 'running'} after ${at} steps`}>{k.a.map((x, i) => <rect key={i} x={i * 10 + 1} width="8" y={100 - 96 * x / top} height={96 * x / top} className={i === k.i || i === k.j ? 'hot' : ''} />)}</svg></div>
    })}</div>
    <div className="toolbar"><button className="fill" disabled={!lanes.length} onClick={() => { if (over) setT(0); setGo(!go) }}>{go ? 'Pause' : over ? 'Race again' : t ? 'Continue' : 'Start the race'}</button><button onClick={() => fresh(shape)}>New numbers</button><button onClick={reset} disabled={!t}>Back to the start</button>
      <p role="status">{over && lanes.length > 1 ? `${sortById[order[0].id].name} needed the fewest steps: ${order[0].f.length - 1}. ${sortById[order.at(-1)!.id].name} needed ${order.at(-1)!.f.length - 1}.` : ''}</p></div></div>
}

const yes = (b: boolean) => <span className={b ? 'yep' : 'nope'}>{b ? 'Yes' : 'No'}</span>
function Compare() {
  return <div className="gridWrap"><table className="cmpT"><thead><tr>{['Algorithm', 'Best', 'Average', 'Worst', 'Space', 'Stable', 'In place', 'Use it for'].map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{sorts.map(s => <tr key={s.id}><th scope="row"><a href={`#q-${s.slug}`}>{s.name}</a></th><td>{s.best}</td><td>{s.id === 210 ? 'Depends on the gaps' : s.time}</td><td>{s.worst}</td><td>{s.space}</td><td>{yes(s.stable)}</td><td>{yes(s.inPlace)}</td><td className="use">{s.use}</td></tr>)}</tbody></table></div>
}

export function SortHome() {
  const p = useProgress(), done = sorts.filter(s => statusOf(p, s.id) === 'remembered').length
  return <>
    <section className="sqlHead"><div className="wrap"><div className="titleRow"><div><h1>Sorting algorithms</h1><p className="lead">{sorts.length} ways to sort, each with an animation you can feed your own numbers, C++ code and a quick check.</p></div>
      <div className="row"><a className="btn fill" href="#q-bubble-sort">Start with Bubble Sort</a><a className="btn" href="#test-merge-sort">Test me on sorting</a></div></div><Race /></div></section>
    <section className="band"><div className="wrap"><h2>Learn these 7 first</h2><p className="lead">Interviewers ask about these most. The others are easy once you know them, because each one improves an idea from this list.</p>
      <ol className="firsts">{sorts.slice(0, 7).map(q => <li key={q.id} className={`c-${tone(q)}`}><a href={`#q-${q.slug}`}><b>{q.name}</b><span>{q.phrase}</span></a></li>)}</ol></div></section>
    <section className="band soft"><div className="wrap"><h2>All {sorts.length} algorithms</h2><p className="small">{done} of {sorts.length} remembered</p>
      {families.map(f => <div key={f.id} className={`sortFam c-${f.color}`}><h3>{f.name}</h3><p>{f.clue}.</p><ul className="sortCards">{byTopic[f.id].map(q => <li key={q.id}><a href={`#q-${q.slug}`}><Toon id={q.id} /><b>{q.name}</b><span>{q.phrase}</span></a><div className="row"><Diff q={q} /><code>{q.time}</code><Mark id={q.id} /></div></li>)}</ul></div>)}</div></section>
    <section className="band"><div className="wrap"><h2>Compare them all</h2><p className="lead">Stable means equal numbers keep their old order. In place means almost no extra memory.</p><Compare /></div></section>
  </>
}

/** Lets a visitor run the animation on their own numbers. */
export function OwnNumbers({ q, pl, set }: { q: Sort; pl: Player; set: (a: number[] | undefined) => void }) {
  const [text, setText] = useState(q.demo.join(', ')), [err, setErr] = useState('')
  const run = (a: number[]) => { const e = refuse(q.id, a); setErr(e); if (!e) { setText(a.join(', ')); set(a) } }
  return <form className="own" onSubmit={e => { e.preventDefault(); const parts = text.split(/[\s,]+/).filter(Boolean); run(parts.map(x => /^\d+$/.test(x) ? +x : NaN)) }}>
    <label htmlFor="own-nums">Try your own numbers</label><input id="own-nums" inputMode="numeric" autoComplete="off" value={text} onChange={e => setText(e.target.value)} aria-invalid={!!err} aria-describedby="own-err" />
    <button className="fill" type="submit">Animate</button><button type="button" onClick={() => run(shuffled(q.id))}>Shuffle</button>{pl.input && <button type="button" onClick={() => { setErr(''); setText(q.demo.join(', ')); set(undefined) }}>Use the example</button>}
    <p id="own-err" role="status">{err}</p></form>
}

export const SortFacts = ({ q }: { q: Sort }) => <dl className="sortFacts">{([['Best case', q.best], ['Average', q.id === 210 ? 'Depends on the gaps' : q.time], ['Worst case', q.worst], ['Stable', q.stable ? 'Yes' : 'No'], ['In place', q.inPlace ? 'Yes' : 'No'], ['Use it for', q.use]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

export function SortBand() {
  return <section className="band sortBand"><div className="wrap"><div><h2>See every sorting algorithm move</h2><p className="lead">{sorts.length} sorts, from Bubble Sort to the one behind C++ std::sort. Race them against each other, or type your own numbers and watch.</p><div className="row"><a className="btn fill" href="#sorting">Open Sorting</a></div></div>
    <ol>{sorts.slice(0, 5).map(q => <li key={q.id}><a href={`#q-${q.slug}`}><b>{q.name}</b><span>{q.phrase}</span></a></li>)}</ol></div></section>
}
export function SortMeters() {
  const p = useProgress()
  return <section><h2>Sorting algorithms</h2><ul className="meters">{families.map(f => { const n = byTopic[f.id], k = n.filter(q => statusOf(p, q.id) === 'remembered').length; return <li key={f.id}><span>{topicOf[f.id].name}</span><div className={`meter c-${f.color}`}><i style={{ width: `${100 * k / n.length}%` }} /></div><b>{k}/{n.length}</b></li> })}</ul><p className="small">Sorting has its own count. It is not part of the 75.</p></section>
}
