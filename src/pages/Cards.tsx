import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { problems, topicOf, type Problem } from '../data'
import { CodeView } from '../components/Code'
import { Diff, Tags, Toon } from '../components/bits'
import { Stage, usePlayer } from '../components/Stage'
import { rate, readLocal, summary, useProgress, writeLocal, type Rating } from '../lib/store'
import { go, tone, typing } from '../lib/ui'

function Back({ q, pl }: { q: Problem; pl: ReturnType<typeof usePlayer> }) {
  return <div className="back"><div className="learn"><div><p className="phrase">{q.phrase}</p><div className="row"><Tags q={q} /></div><ol className="plainSteps">{q.steps.map((s, i) => <li key={s} className={pl.frames[pl.i].s === i + 1 ? 'on' : ''}>{s}</li>)}</ol><p><b>{q.time}</b> time, <b>{q.space}</b> space</p></div><Stage q={q} pl={pl} /></div><CodeView q={q} compact active={pl.frames[pl.i].c} /></div>
}

/** Continuous flashcards. today = only the questions due now. */
export default function Cards({ today }: { today: boolean }) {
  const p = useProgress(), deck = useMemo(() => today ? summary(p).today : problems, [today])
  const [i, setI] = useState(() => today ? 0 : Math.min(74, readLocal('dsa-card', 0))), [open, setOpen] = useState(false), [seen, setSeen] = useState<Record<number, Rating>>({})
  const q = deck[Math.min(i, deck.length - 1)] ?? problems[0], pl = usePlayer(q.id)
  const move = (d: number) => { const n = Math.max(0, Math.min(deck.length, i + d)); setI(n); setOpen(false); if (!today) writeLocal('dsa-card', n >= deck.length ? 0 : n); scrollTo(0, 0) }
  const flip = () => { setOpen(o => !o); if (!open) pl.replay() }
  const mark = (r: Rating) => { rate(q.id, r); setSeen({ ...seen, [q.id]: r }); move(1) }
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'ArrowRight') move(1); else if (e.key === 'ArrowLeft') move(-1)
      else if (e.key === ' ') { if ((e.target as HTMLElement).tagName === 'BUTTON') (e.target as HTMLElement).blur(); flip() } else if (e.key.toLowerCase() === 'r' && open) pl.replay(); else return
      e.preventDefault()
    }
    addEventListener('keydown', f); return () => removeEventListener('keydown', f)
  })
  if (!deck.length || i >= deck.length) {
    const c = (r: Rating) => Object.values(seen).filter(x => x === r).length, again = deck.filter(x => seen[x.id] === 'forgot')
    return <div className="wrap page finish"><h1>{deck.length ? 'You reached the end of the deck' : 'Nothing is due today'}</h1><p className="lead">{Object.keys(seen).length ? `${c('easy')} remembered easily, ${c('partial')} partially, ${c('forgot')} forgotten.` : 'Rate cards as you go, so the machine knows when to bring them back.'}</p>
      {again.length > 0 && <><h2>Try the forgotten ones again</h2><ul className="chips">{again.map(x => <li key={x.id}><a className="btn" href={`#test-${x.slug}`}>{x.name}</a></li>)}</ul></>}<div className="row"><button className="fill" onClick={() => { setI(0); setSeen({}) }}>Start again</button><button onClick={() => go('progress')}>See my progress</button></div></div>
  }
  return <div className="wrap page deck"><div className="deckTop"><a href="#revise">Close</a><div className="prog" role="progressbar" aria-label="Deck progress" aria-valuemin={0} aria-valuemax={deck.length} aria-valuenow={i + 1}><i style={{ width: `${100 * (i + 1) / deck.length}%` }} /></div><span>{i + 1} of {deck.length}</span></div>
    <motion.div key={`${q.id}-${open}`} initial={{ rotateY: open ? -70 : 0, opacity: open ? .4 : 0, x: open ? 0 : 24 }} animate={{ rotateY: 0, opacity: 1, x: 0 }} transition={{ duration: .28 }} className={`flash c-${tone(q)} ${open ? 'open' : ''}`}>
      {!open ? <button className="front" onClick={flip}><Toon id={q.id} /><Diff q={q} /><strong>{q.name}</strong><span>Say the pattern, the steps and the code. Then reveal.</span></button>
        : <><h1>{q.name}</h1><Back q={q} pl={pl} /></>}
    </motion.div>
    <div className="deckBar"><button onClick={() => move(-1)} disabled={i === 0}>Previous</button>{open ? <><button className="easy" onClick={() => mark('easy')}>Easy</button><button className="part" onClick={() => mark('partial')}>Partly</button><button className="forg" onClick={() => mark('forgot')}>Forgot</button></> : <button className="fill" onClick={flip}>Reveal answer</button>}<button onClick={() => move(1)}>Next</button></div>
    <p className="small keys"><kbd>←</kbd> <kbd>→</kbd> move, <kbd>Space</kbd> reveal, <kbd>R</kbd> replay the animation.{open && ` ${topicOf[q.topic].name}: ${topicOf[q.topic].clue}.`}</p></div>
}
