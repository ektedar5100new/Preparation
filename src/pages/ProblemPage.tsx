import { useState } from 'react'
import { isSort, near, topicOf, type Problem } from '../data'
import { CodeView } from '../components/Code'
import { Diff, Mark, Quiz, RateBar, Tags, Toon } from '../components/bits'
import { Stage, usePlayer } from '../components/Stage'
import { tone } from '../lib/ui'
import { sortById } from '../sort/algos'
import { OwnNumbers, SortFacts } from '../sort/pages'

export default function ProblemPage({ q }: { q: Problem }) {
  const sort = isSort(q.id) ? sortById[q.id] : null, [own, setOwn] = useState<{ id: number; a?: number[] }>({ id: q.id })
  const pl = usePlayer(q.id, true, own.id === q.id ? own.a : undefined), f = pl.frames[pl.i], prev = near(q, -1), next = near(q, 1)
  return <article>
    <header className={`qhead c-${tone(q)}`}><div className="wrap"><Toon id={q.id} /><div>
      <div className="row"><Diff q={q} /><Tags q={q} /><Mark id={q.id} /></div>
      <h1>{q.name}</h1><p className="phrase">{q.phrase}</p><p>{q.picture}</p></div></div></header>
    <div className="wrap qbody">
      <p className="ask"><b>The question.</b> {q.ask} {!sort ? <a href={`https://leetcode.com/problems/${q.slug}/`} target="_blank" rel="noreferrer">Open LeetCode {q.lc}</a> : sort.link && <>{sort.link[2]} <a href={`https://leetcode.com/problems/${sort.link[1]}/`} target="_blank" rel="noreferrer">LeetCode {sort.link[0]}</a>.</>}</p>
      {sort && <OwnNumbers key={q.id} q={sort} pl={pl} set={a => setOwn({ id: q.id, a })} />}
      <section className="learn"><div><h2>{q.steps.length} steps</h2><ol className="steps">{q.steps.map((s, i) => <li key={s}><button className={f.s === i + 1 ? 'on' : ''} onClick={() => { pl.play(false); const at = pl.frames.findIndex(x => x.s === i + 1); if (at >= 0) pl.set(at) }}><b>{i + 1}</b>{s}</button></li>)}</ol><p className="small">The step lights up as the animation reaches it. Click a step to jump there.</p></div>
        <Stage q={q} pl={pl} /></section>
      <section><h2>C++ solution</h2><CodeView q={q} active={f.c} /></section>
      <section className="facts"><div className="big c-blue"><span>Time</span><b>{q.time}</b><p>{q.why[0]}</p></div><div className="big c-green"><span>Space</span><b>{q.space}</b><p>{q.why[1]}</p></div>
        <div className="big c-orange"><span>Do not forget</span><p>{q.trap}</p>{q.brute && <p className="small">Slower way: {q.brute[0]}. {q.brute[1]}.</p>}</div></section>
      {sort && <SortFacts q={sort} />}
      <section className="say"><h2>Say this in the interview</h2><blockquote>{q.say}</blockquote><p className="small">About {Math.round(q.say.split(' ').length / 2.6)} seconds when spoken at a normal pace.</p></section>
      <section><h2>Quick check</h2><Quiz q={q} key={q.id} /></section>
      <section className="end"><RateBar q={q} key={q.id} /><a className="btn" href={`#trainer-${q.slug}`}>Practise the code</a></section>
      <nav className="pn" aria-label="Neighbouring questions"><a href={`#q-${prev.slug}`}><span>Previous</span><b>{prev.name}</b></a><a href={`#q-${next.slug}`}><span>{sort ? 'Next algorithm' : 'Next in the sheet'}</span><b>{next.name}</b></a></nav>
      <p className="small">{sort ? 'Family' : 'Topic'}: {topicOf[q.topic].name}. {topicOf[q.topic].clue}.</p>
    </div></article>
}
