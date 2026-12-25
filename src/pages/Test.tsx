import { useState } from 'react'
import { deckOf, topicOf, type Problem } from '../data'
import { Blanks } from '../components/Blanks'
import { CodeView } from '../components/Code'
import { Choice, Diff, Order, Toon, patternOptions, timeOptions } from '../components/bits'
import { rate, statusOf, useProgress } from '../lib/store'
import { go, tone } from '../lib/ui'

/** Forgotten and new questions come up more often than remembered ones. */
export function useRandom() {
  const p = useProgress()
  return (not?: number) => { const bag = deckOf(not ?? 0).filter(q => q.id !== not).flatMap(q => Array(statusOf(p, q.id) === 'revise' ? 4 : statusOf(p, q.id) === 'new' ? 2 : 1).fill(q) as Problem[]); return bag[Math.floor(Math.random() * bag.length)] }
}

const asks = ['Which pattern is used?', 'What is the main idea?', 'What are the algorithm steps?', 'Can you reconstruct the code?', 'What is the complexity?']
export default function Test({ q }: { q: Problem }) {
  const rnd = useRandom(), [at, setAt] = useState(0), [res, setRes] = useState<(boolean | null)[]>([]), [show, setShow] = useState<Set<string>>(new Set()), [said, say] = useState('')
  const done = (i: number) => (ok: boolean) => setRes(r => { const n = [...r]; n[i] = n[i] ?? ok; return n })
  const flip = (k: string) => setShow(s => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n })
  const finish = (ok: boolean) => { const d = rate(q.id, ok ? 'easy' : 'forgot'); say(ok ? `Well done. It returns in ${d} day${d > 1 ? 's' : ''}.` : 'It is back on today’s list. Read the card once, then try again.') }
  const T = topicOf[q.topic]
  return <div className="wrap page test"><div className="titleRow"><h1>Test my memory</h1><div className="row"><button onClick={() => go(`test-${rnd(q.id).slug}`)}>Another question</button><a className="btn" href="#interview">Interview in 30 seconds</a></div></div>
    <div className={`testHead c-${tone(q)}`}><Toon id={q.id} /><div><Diff q={q} /><h2>{q.name}</h2><p>Answer from memory first. Reveal only when you are stuck.</p></div></div>
    <div className="testGrid"><div>
      <ol className="asks">{asks.map((a, i) => <li key={a} className={i === at ? 'on' : ''}><button onClick={() => setAt(i)} aria-expanded={i === at}><b className={res[i] == null ? '' : res[i] ? 'ok' : 'no'}>{i + 1}</b>{a}</button>
        <div hidden={i !== at}>{i === 0 ? <Choice ask="Pick one" options={patternOptions(q)} seed={q.id} onAnswer={done(0)} /> : i === 1 ? <Choice ask={q.quiz[0]} options={q.quiz.slice(1)} seed={q.id + 5} onAnswer={done(1)} /> : i === 2 ? <Order q={q} onDone={done(2)} /> : i === 3 ? (i === at || res[3] != null) && <Blanks q={q} onDone={done(3)} /> : <Choice ask="Time complexity" options={timeOptions(q)} seed={q.id + 9} onAnswer={ok => { done(4)(ok); }} />}
          {i < 4 && <button className="nextQ" onClick={() => setAt(i + 1)}>Next question</button>}{i === 4 && res[4] != null && <p>Space is <b>{q.space}</b>. {q.why[0]}</p>}</div></li>)}</ol>
    </div><aside><h3>Stuck?</h3>
      {([['hint', 'Show Hint', `${T.clue}.`], ['phrase', 'Show Memory Phrase', q.phrase], ['pattern', 'Reveal Pattern', [T.name, ...q.also].join(', ')]] as const).map(([k, l, t]) => <div key={k}><button onClick={() => flip(k)} aria-expanded={show.has(k)}>{l}</button>{show.has(k) && <p className="reveal">{t}</p>}</div>)}
      <div><button onClick={() => flip('algo')} aria-expanded={show.has('algo')}>Show Algorithm</button>{show.has('algo') && <ol className="reveal">{q.steps.map(s => <li key={s}>{s}</li>)}</ol>}</div>
      <div><button onClick={() => flip('code')} aria-expanded={show.has('code')}>Reveal C++ Code</button></div></aside></div>
    {show.has('code') && <CodeView q={q} />}
    <div className="verdict"><button className="easy" onClick={() => finish(true)}>I Remember This</button><button className="forg" onClick={() => finish(false)}>I Forgot This</button><p role="status">{said} {said && <><a href={`#q-${q.slug}`}>Open the memory card</a> or <button className="linkish" onClick={() => go(`test-${rnd(q.id).slug}`)}>get the next question</button>.</>}</p></div></div>
}
