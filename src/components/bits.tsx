import { useMemo, useState } from 'react'
import { families, isSort, problems, sorts, topicOf, topics, type Problem } from '../data'
import { rate, statusOf, useProgress, type Rating } from '../lib/store'
import { patterns, shuffle, tone } from '../lib/ui'
import { toon } from './toons'

export const Toon = ({ id }: { id: number }) => <div className="toon" dangerouslySetInnerHTML={{ __html: toon(id) }} />
export const Diff = ({ q }: { q: Problem }) => <span className={`diff ${q.diff}`}>{q.diff}</span>
export const Tags = ({ q }: { q: Problem }) => <>{patterns(q).map((p, i) => <span key={p} className={`tag c-${i ? 'none' : tone(q)}`}>{p}</span>)}</>
const words = { new: 'Not started', remembered: 'Remembered', revise: 'To revise' }
export const Mark = ({ id }: { id: number }) => { const s = statusOf(useProgress(), id); return <span className={`mark ${s}`}>{words[s]}</span> }

export function Ring({ n, of, label, c }: { n: number; of: number; label: string; c: string }) {
  const L = 2 * Math.PI * 26, f = of ? Math.min(1, n / of) : 0
  return <div className={`gauge c-${c}`}><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" /><circle cx="32" cy="32" r="26" className="v" strokeDasharray={`${f * L} ${L}`} style={{ opacity: f ? 1 : 0 }} transform="rotate(-90 32 32)" /></svg><div><b>{n}</b><span>{label}</span></div></div>
}

export function RateBar({ q, onDone }: { q: { id: number }; onDone?: () => void }) {
  const [said, say] = useState<string>('')
  const pick = (r: Rating) => { const d = rate(q.id, r); say(d ? `Saved. You will see it again in ${d} day${d > 1 ? 's' : ''}.` : q.id > 1000 ? 'Saved. It is due again today, so try it once more soon.' : 'Saved. It is on today’s list, so try it again soon.'); onDone?.() }
  return <div className="rate"><h3>How well did you remember this?</h3><div>
    <button className="easy" onClick={() => pick('easy')}>Remembered easily</button>
    <button className="part" onClick={() => pick('partial')}>Remembered partially</button>
    <button className="forg" onClick={() => pick('forgot')}>Completely forgotten</button></div>
    <p role="status">{said}</p></div>
}

/** One multiple-choice question. The first option given is the right one. */
export function Choice({ ask, options, seed, onAnswer }: { ask: string; options: string[]; seed: number; onAnswer?: (ok: boolean) => void }) {
  const [got, set] = useState<string | null>(null), list = useMemo(() => shuffle(options, seed), [options.join('|'), seed]), right = options[0]
  return <fieldset className="choice"><legend>{ask}</legend>{list.map(o => <button key={o} disabled={got !== null} className={got === null ? '' : o === right ? 'ok' : o === got ? 'no' : 'rest'} onClick={() => { set(o); onAnswer?.(o === right) }}>{o}{got !== null && o === right && <span> (correct)</span>}{got === o && o !== right && <span> (your answer)</span>}</button>)}</fieldset>
}

const others = (right: string, pool: string[], seed: number) => [right, ...shuffle([...new Set(pool)].filter(x => x !== right), seed).slice(0, 3)]
export const patternOptions = (q: Problem) => others(topicOf[q.topic].name, (isSort(q.id) ? families : topics).map(t => t.name).filter(n => !q.also.includes(n)), q.id * 7)
const plain = ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)', 'O(1)', 'O(2ⁿ)']
export const timeOptions = (q: Problem) => others(q.time, q.time.length > 9 ? [...problems.map(p => p.time).filter(t => t.length > 6 && t !== q.time), 'O(n²)'] : plain, q.id * 11)

export function Quiz({ q }: { q: Problem }) {
  return <div className="quiz" key={q.id}>
    <Choice ask={q.quiz[0]} options={q.quiz.slice(1)} seed={q.id} />
    <Choice ask={isSort(q.id) ? 'Which family does it belong to?' : 'Which pattern solves this question?'} options={patternOptions(q)} seed={q.id + 100} />
    <Choice ask="What is the time complexity?" options={timeOptions(q)} seed={q.id + 200} />
  </div>
}

/** Rebuild the order of the steps by clicking them. */
export function Order({ q, onDone }: { q: Problem; onDone?: (ok: boolean) => void }) {
  const mixed = useMemo(() => { const m = shuffle(q.steps, q.id * 13); return m.every((x, i) => x === q.steps[i]) ? [...m.slice(1), m[0]] : m }, [q])
  const [picked, set] = useState<string[]>([]), [slips, slip] = useState(0), [wrong, setWrong] = useState('')
  const click = (s: string) => { if (s === q.steps[picked.length]) { const n = [...picked, s]; set(n); setWrong(''); if (n.length === q.steps.length) onDone?.(slips === 0) } else { slip(slips + 1); setWrong(s) } }
  return <div className="order"><p>Click the steps in the right order.</p>{mixed.map(s => { const i = picked.indexOf(s); return <button key={s} disabled={i >= 0} className={i >= 0 ? 'ok' : wrong === s ? 'no' : ''} onClick={() => click(s)}><b>{i >= 0 ? i + 1 : '?'}</b>{s}</button> })}
    {wrong && <p className="soft">Not yet. Something else comes before that.</p>}</div>
}

export function Pick({ value, onChange, id, label }: { value: number; onChange: (id: number) => void; id: string; label: string }) {
  return <label className="pick">{label}<select id={id} value={value} onChange={e => onChange(+e.target.value)}>{[...topics, ...families].map(t => <optgroup key={t.id} label={t.name}>{[...problems, ...sorts].filter(p => p.topic === t.id).map(p => <option key={p.id} value={p.id}>{isSort(p.id) ? '' : `${p.id}. `}{p.name}</option>)}</optgroup>)}</select></label>
}
