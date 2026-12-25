import { useMemo, useState } from 'react'
import { byTopic, problems, topicOf, topics, type Problem } from '../data'
import { CodeView } from '../components/Code'
import { Diff, Mark, Toon } from '../components/bits'
import { readLocal, statusOf, useProgress, writeLocal, type Status } from '../lib/store'
import { matches, tone } from '../lib/ui'

function useFilter(key: string) {
  const p = useProgress(), [f, setF] = useState(() => readLocal(`dsa-f-${key}`, { q: '', topic: '', diff: '', st: '' }))
  const set = (x: Partial<typeof f>) => setF(o => { const n = { ...o, ...x }; writeLocal(`dsa-f-${key}`, n); return n })
  const list = useMemo(() => problems.filter(q => matches(q, f.q) && (!f.topic || q.topic === f.topic) && (!f.diff || q.diff === f.diff) && (!f.st || statusOf(p, q.id) === f.st as Status)), [f, p])
  const bar = <div className="filters"><input id={`${key}-q`} type="search" placeholder="Search by name, pattern or phrase" aria-label="Search questions" value={f.q} onChange={e => set({ q: e.target.value })} />
    <select id={`${key}-t`} aria-label="Pattern" value={f.topic} onChange={e => set({ topic: e.target.value })}><option value="">All patterns</option>{topics.map(t => <option key={t.id} value={t.id}>{t.name} ({byTopic[t.id].length})</option>)}</select>
    <select id={`${key}-d`} aria-label="Difficulty" value={f.diff} onChange={e => set({ diff: e.target.value })}><option value="">All levels</option><option>Easy</option><option>Medium</option></select>
    <select id={`${key}-s`} aria-label="Status" value={f.st} onChange={e => set({ st: e.target.value })}><option value="">Any status</option><option value="remembered">Remembered</option><option value="revise">To revise</option><option value="new">Not started</option></select>
    <span className="small">{list.length} of 75</span></div>
  const none = !list.length && <div className="nothing"><p>No question matches these filters.</p><button onClick={() => set({ q: '', topic: '', diff: '', st: '' })}>Clear filters</button></div>
  return { list, bar, none }
}

export function AllQuestions() {
  const { list, bar, none } = useFilter('all')
  return <div className="wrap page"><h1>All 75 questions</h1>{bar}{none}<ul className="qlist">{list.map(q => <li key={q.id}><a href={`#q-${q.slug}`}><i>{q.id}</i><b>{q.name}</b><span className={`tag c-${tone(q)}`}>{topicOf[q.topic].name}</span><em>{q.phrase}</em><Diff q={q} /><Mark id={q.id} /></a></li>)}</ul></div>
}

function Card({ q }: { q: Problem }) {
  const [code, set] = useState(false)
  return <li className={`mini c-${tone(q)} ${code ? 'wide' : ''}`}><a className="top" href={`#q-${q.slug}`}><Toon id={q.id} /><b>{q.name}</b></a><div className="row"><Diff q={q} /><span className={`tag c-${tone(q)}`}>{topicOf[q.topic].name}</span></div>
    <p className="phrase">{q.phrase}</p><ol>{q.steps.map(s => <li key={s}>{s}</li>)}</ol><button onClick={() => set(!code)} aria-expanded={code}>{code ? 'Hide C++ solution' : 'Show C++ solution'}</button>{code && <CodeView q={q} compact />}</li>
}
export function Revise() {
  const { list, bar, none } = useFilter('rev')
  return <div className="wrap page"><div className="titleRow"><div><h1>Quick revision</h1><p className="lead">Name, phrase, steps, code. The whole sheet on one page.</p></div><a className="btn fill big" href="#cards">REVISE ALL 75</a></div>{bar}{none}<ul className="cards">{list.map(q => <Card key={q.id} q={q} />)}</ul></div>
}
