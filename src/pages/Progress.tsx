import { useState } from 'react'
import { byTopic, problems, sorts, topics } from '../data'
import { Ring } from '../components/bits'
import { LearnMeters } from '../learn/pages'
import { SortMeters } from '../sort/pages'
import { SqlMeters } from '../sql/pages'
import { INTERVALS, day, plusDays, resetAll, statusOf, summary, useProgress, useSync } from '../lib/store'

export default function ProgressPage() {
  const p = useProgress(), s = summary(p), sync = useSync(), [sure, setSure] = useState(false)
  const weeks = Array.from({ length: 28 }, (_, i) => plusDays(i - 27)), boxes = [1, 2, 3, 4, 5].map(b => problems.filter(q => p.cards[q.id]?.box === b).length)
  const when = (d: string) => d <= day() ? 'today' : d === plusDays(1) ? 'tomorrow' : new Date(d + 'T00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
  const next = [...problems, ...sorts].filter(q => p.cards[q.id]).sort((a, b) => p.cards[a.id].due.localeCompare(p.cards[b.id].due))
  return <div className="wrap page"><div className="titleRow"><h1>My progress</h1><span className="small">{sync}</span></div>
    <div className="rings"><Ring n={75} of={75} label="Total Questions" c="purple" /><Ring n={s.remembered.length} of={75} label="Questions Remembered" c="green" /><Ring n={s.revise.length} of={75} label="Questions To Revise" c="orange" /><Ring n={s.mastered.length} of={17} label="Patterns Mastered" c="blue" /><Ring n={s.streak} of={30} label="Daily Revision Streak" c="pink" /></div>
    <section className="today"><div><h2>Today's Questions to Remember</h2><p>{s.due.length ? `${s.due.length} due today. Forgotten ones come first.` : 'No reviews are due today.'}</p>{s.today.length > 0 && <a className="btn fill" href="#cards-today">{s.due.length ? 'Revise these now' : 'Learn new ones'}</a>}</div>
      <ol>{s.today.slice(0, 8).map(q => <li key={q.id}><a href={`#test-${q.slug}`}><b>{q.name}</b><span>{p.cards[q.id] ? p.cards[q.id].last === 'forgot' ? 'Forgotten' : p.cards[q.id].last === 'partial' ? 'Partly remembered' : 'Time to repeat' : 'New'}</span></a></li>)}</ol></section>
    <div className="two"><section><h2>Patterns</h2><ul className="meters">{topics.map(t => { const n = byTopic[t.id], k = n.filter(q => statusOf(p, q.id) === 'remembered').length; return <li key={t.id}><span>{t.name}</span><div className={`meter c-${t.color}`}><i style={{ width: `${100 * k / n.length}%` }} /></div><b>{k}/{n.length}</b></li> })}</ul></section>
      <section><h2>Memory strength</h2><p className="small">Each easy answer moves a question to a longer gap. A forgotten one goes back to the start.</p><ul className="meters">{INTERVALS.map((d, i) => <li key={d}><span>{d} day{d > 1 ? 's' : ''}</span><div className="meter c-green"><i style={{ width: `${100 * boxes[i] / 75}%` }} /></div><b>{boxes[i]}</b></li>)}</ul>
        <h2>Last four weeks</h2><div className="days" role="img" aria-label={`${weeks.filter(d => p.days.includes(d)).length} active days in the last 28`}>{weeks.map(d => <i key={d} title={d} className={p.days.includes(d) ? 'on' : ''} />)}</div></section></div>
    <div className="two"><SortMeters /><SqlMeters /><LearnMeters /></div>
    {next.length > 0 && <section><h2>Coming up</h2><ul className="qlist slim">{next.slice(0, 12).map(q => <li key={q.id}><a href={`#q-${q.slug}`}><b>{q.name}</b><em>{q.phrase}</em><span>{when(p.cards[q.id].due)}</span></a></li>)}</ul></section>}
    <section className="reset">{sure ? <><p>This clears every review and your streak. It cannot be undone.</p><button className="forg" onClick={() => { resetAll(); setSure(false) }}>Clear my progress</button><button onClick={() => setSure(false)}>Keep it</button></> : <button onClick={() => setSure(true)} disabled={!Object.keys(p.cards).length}>Clear my progress</button>}</section></div>
}
