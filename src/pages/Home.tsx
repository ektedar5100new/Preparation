import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { byTopic, problems, topicOf, topics } from '../data'
import { statusOf, summary, useProgress } from '../lib/store'
import { go, tone } from '../lib/ui'
import { Diff, Ring } from '../components/bits'
import { LearnBand } from '../learn/pages'
import { MlBand } from '../ml/pages'
import { SortBand } from '../sort/pages'
import { SqlBand } from '../sql/pages'

/** The memory machine: one capsule per question. Remembered ones wake up and smile. */
function Machine() {
  const p = useProgress(), [turn, setTurn] = useState(0), [drop, setDrop] = useState<number | null>(null)
  const spots = useMemo(() => {
    const out: [number, number][] = [], r = 15.4
    for (let row = 0; row < 12; row++) for (let k = -6; k <= 6; k++) { const x = 200 + k * 2 * r + (row % 2 ? r : 0), y = 302 - row * r * 1.74; if (Math.hypot(x - 200, y - 186) < 146) out.push([x, y]) }
    return out.slice(0, 75)
  }, [])
  // spread the topics so neighbours differ in colour
  const order = useMemo(() => problems.map((_, i) => problems[(i * 32) % 75]), [])
  const spin = () => {
    if (drop) return
    const pool = problems.filter(q => statusOf(p, q.id) !== 'remembered'), q = (pool.length ? pool : problems)[Math.floor(Math.random() * (pool.length || 75))]
    setTurn(turn + 1); setDrop(q.id); setTimeout(() => go(`test-${q.slug}`), 1150)
  }
  return <div className="machine">
    <svg viewBox="0 0 400 560" role="group" aria-label="Memory machine with 75 capsules, one for each question">
      <ellipse cx="200" cy="546" rx="150" ry="10" className="shade" />
      <circle cx="200" cy="186" r="166" className="ink glass" />
      {order.map((q, i) => {
        const [x, y] = spots[i], s = statusOf(p, q.id)
        return <g key={q.id} className={`cap c-${tone(q)} ${s}`} onClick={() => go(`q-${q.slug}`)}><title>{q.name}</title>
          <circle cx={x} cy={y} r="14" /><path d={`M${x - 14} ${y}a14 14 0 0 0 28 0Z`} className="half" />
          {s === 'remembered' ? <path className="face" d={`M${x - 5} ${y - 4}v.1M${x + 5} ${y - 4}v.1M${x - 5} ${y + 3}q5 6 10 0`} /> : s === 'revise' ? <path className="face" d={`M${x - 5} ${y - 4}v.1M${x + 5} ${y - 4}v.1M${x - 4} ${y + 5}h8`} /> : null}</g>
      })}
      <path className="ink base" d="M92 330H308L330 520Q330 540 310 540H90Q70 540 70 520Z" />
      <path className="ink baseDark" d="M308 330L330 520Q330 540 310 540H282L268 330Z" />
      <path className="shine" d="M74 128Q96 68 156 48" />
      <path className="ink rim" d="M84 318H316Q326 318 326 330T316 342H84Q74 342 74 330T84 318Z" />
      <path className="ink cap0" d="M150 26Q152 8 200 8T250 26Z" />
      <rect x="106" y="356" width="188" height="42" rx="8" className="ink plate" /><text x="200" y="378">Interview Hacks</text>
      <motion.g className="crank" role="button" tabIndex={0} aria-label="Turn the handle for a random question" onClick={spin} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spin() } }}>
        <circle cx="140" cy="452" r="36" className="ink dial" /><motion.g animate={{ rotate: turn * 360 }} transition={{ duration: .9, ease: 'easeInOut' }} style={{ transformOrigin: '140px 452px' }}><rect x="112" y="443" width="56" height="18" rx="9" className="ink knob" /><circle cx="160" cy="452" r="4" className="pin" /></motion.g>
      </motion.g>
      <rect x="206" y="420" width="86" height="76" rx="12" className="ink chute" />
      {drop && <motion.g className={`cap c-${tone(problems[drop - 1])} remembered`} initial={{ y: -70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .55, type: 'spring', stiffness: 260, damping: 14 }}><circle cx="249" cy="474" r="19" /><path d="M230 474a19 19 0 0 0 38 0Z" className="half" /></motion.g>}
      <path className="ink flap" d="M212 426H286V442H212Z" />
    </svg>
    <button onClick={spin}>Turn the handle for a random question</button>
  </div>
}

/** Ring positions in percent, clockwise from the top left. */
const ring: [number, number][] = [[13, 6], [38, 6], [62.5, 6], [87, 6], [87, 22], [87, 36.5], [87, 51], [87, 65.5], [87, 80], [87, 94.5], [63, 94.5], [37.5, 94.5], [12, 94.5], [12, 77], [12, 59.5], [12, 42], [12, 24]]

function TopicMap() {
  const p = useProgress(), [on, set] = useState('window'), t = topicOf[on]
  return <section className="band soft"><div className="wrap"><h2>Pick a pattern</h2><p className="lead">17 patterns hold all 75 questions. Click one to see what belongs to it.</p>
    <div className="tm"><div className="radial">
      <svg viewBox="0 0 700 560" aria-hidden="true">{topics.map((x, i) => { return <line key={x.id} x1="350" y1="280" x2={ring[i][0] * 7} y2={ring[i][1] * 5.6} className={`c-${x.color} ${on === x.id ? 'on' : ''}`} /> })}</svg>
      <div className="core"><b>BLIND 75</b></div>
      {topics.map((x, i) => { const n = byTopic[x.id]; return <button key={x.id} className={`node c-${x.color} ${on === x.id ? 'on' : ''}`} style={{ left: `${ring[i][0]}%`, top: `${ring[i][1]}%` }} aria-pressed={on === x.id} onClick={() => set(x.id)}>{x.name}<small>{n.filter(q => statusOf(p, q.id) === 'remembered').length}/{n.length}</small></button> })}
    </div>
      <div className={`side c-${t.color}`}><h3>{t.name}</h3><p>{t.clue}.</p><ul>{byTopic[on].map(q => <li key={q.id}><a href={`#q-${q.slug}`}>{q.name}</a><Diff q={q} /></li>)}</ul><a className="btn" href="#map">Open the full memory map</a></div></div></div></section>
}

const cycle: [string, string][] = [['See', 'Watch the algorithm move'], ['Understand', 'Follow three to four steps'], ['Connect', 'Link it to one funny picture'], ['Remember', 'Repeat one short phrase'], ['Recall', 'Answer before you look'], ['Solve', 'Write the C++ yourself']]

export default function Home() {
  const s = summary(useProgress()), first = s.today[0] ?? problems[0]
  return <>
    <section className="hero"><div className="wrap"><div>
      <h1>Remember 75 DSA Questions. Crack Your Coding Interview.</h1>
      <p>Stop memorizing random code. Learn the patterns, visualize the logic, and remember every solution.</p>
      <div className="row"><a className="btn fill" href={`#q-${first.slug}`}>Start Learning</a><a className="btn" href="#map">Open Memory Map</a><a className="btn" href="#test">Test My Memory</a></div>
      <p className="small">{s.remembered.length ? `${s.remembered.length} capsules are awake. ${75 - s.remembered.length} to go.` : 'Each capsule is one question. It wakes up when you remember it.'}</p>
    </div><Machine /></div></section>

    <section className="band"><div className="wrap"><h2>Your memory today</h2>
      <div className="rings"><Ring n={75} of={75} label="Total Questions" c="purple" /><Ring n={s.remembered.length} of={75} label="Questions Remembered" c="green" /><Ring n={s.revise.length} of={75} label="Questions To Revise" c="orange" /><Ring n={s.mastered.length} of={17} label="Patterns Mastered" c="blue" /><Ring n={s.streak} of={30} label="Daily Revision Streak" c="pink" /></div>
      <div className="today"><div><h3>Today's Questions to Remember</h3><p>{s.due.length ? `${s.due.length} due today, forgotten ones first.` : s.fresh.length ? 'Nothing is due, so here are new ones.' : 'All done for today. Come back tomorrow.'}</p>{s.today.length > 0 && <a className="btn fill" href="#cards-today">Revise these now</a>}</div>
        <ol>{s.today.slice(0, 6).map(q => <li key={q.id}><a href={`#q-${q.slug}`}><b>{q.name}</b><span>{q.phrase}</span></a></li>)}{s.today.length > 6 && <li className="more">and {s.today.length - 6} more</li>}</ol></div>
    </div></section>

    <TopicMap />
    <SortBand />
    <SqlBand />
    <LearnBand />
    <MlBand />

    <section className="band"><div className="wrap"><h2>How a question sticks</h2><ol className="cycle">{cycle.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ol></div></section>
  </>
}
