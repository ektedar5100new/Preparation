import { useMemo, useState } from 'react'
import { CopyButton, Hl } from '../components/Code'
import { Choice, Mark, RateBar, Toon } from '../components/bits'
import { day, readLocal, statusOf, useProgress, writeLocal, type Progress, type Status } from '../lib/store'
import { go } from '../lib/ui'
import { groupOf, learnMatches, sectionOf, sections, type LearnQ, type Section } from './index'
import { Theatre, useShots } from './Stage'

const often = { 1: 'Must know', 2: 'Very common', 3: 'Good to know' } as const
const link = (q: LearnQ, test = false) => `${sectionOf(q).key}${test ? 'test' : ''}-${q.slug}`
const dueOf = (p: Progress, s: Section) => s.questions.filter(q => p.cards[q.id] && p.cards[q.id].due <= day())
/** Questions to revise come up most, remembered ones least. */
const randomOf = (p: Progress, s: Section, not?: number) => { const bag = s.questions.filter(q => q.id !== not).flatMap(q => Array(statusOf(p, q.id) === 'revise' ? 4 : statusOf(p, q.id) === 'new' ? 4 - q.ask1 : 1).fill(q) as LearnQ[]); return bag[Math.floor(Math.random() * bag.length)] }
const Level = ({ q }: { q: LearnQ }) => <span className={`diff ${q.level}`}>{q.level}</span>

function Table({ rows }: { rows: string[][] }) {
  return <div className="gridWrap"><table className="cmpT vs"><thead><tr>{rows[0].map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{rows.slice(1).map((r, k) => <tr key={k}>{r.map((c, i) => i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>)}</tr>)}</tbody></table></div>
}

const nf = (n: number) => n >= 100 ? Math.round(n).toLocaleString('en-IN') : n >= 1 ? n.toFixed(1).replace(/\.0$/, '') : n.toFixed(2)
const bytes = (kb: number) => { const u = ['KB', 'MB', 'GB', 'TB', 'PB']; let i = 0; while (kb >= 1000 && i < 4) { kb /= 1000; i++ } return `${nf(kb)} ${u[i]}` }
const people = [10_000, 1_00_000, 10_00_000, 1_00_00_000, 10_00_00_000], peopleT = ['10,000', '1 lakh', '10 lakh', '1 crore', '10 crore'], sizes = [0.5, 5, 200, 2000], sizeT = ['0.5 KB, a text', '5 KB, an order', '200 KB, a small photo', '2 MB, a photo']

/** The rough numbers every design starts with. */
function Estimate() {
  const [u, setU] = useState(3), [n, setN] = useState(10), [w, setW] = useState(10), [z, setZ] = useState(0)
  const per = people[u] * n / 86400, day1 = people[u] * n * w / 100 * sizes[z]
  return <section className="band"><div className="wrap"><h2>Do the rough numbers</h2><p className="lead">Interviewers want to see how you think, not exact values. Move the sliders and watch what changes.</p>
    <div className="est"><div className="estIn">
      <label htmlFor="est-u">Users per day <b>{peopleT[u]}</b></label><input id="est-u" type="range" min={0} max={4} value={u} onChange={e => setU(+e.target.value)} aria-valuetext={peopleT[u]} style={{ '--f': `${u * 25}%` } as React.CSSProperties} />
      <label htmlFor="est-n">Requests per user <b>{n}</b></label><input id="est-n" type="range" min={1} max={50} value={n} onChange={e => setN(+e.target.value)} style={{ '--f': `${(n - 1) / .49}%` } as React.CSSProperties} />
      <label htmlFor="est-w">How many of them save data <b>{w}%</b></label><input id="est-w" type="range" min={0} max={100} step={5} value={w} onChange={e => setW(+e.target.value)} style={{ '--f': `${w}%` } as React.CSSProperties} />
      <label htmlFor="est-z">Size of one saved item</label><select id="est-z" value={z} onChange={e => setZ(+e.target.value)}>{sizeT.map((t, i) => <option key={t} value={i}>{t}</option>)}</select></div>
      <dl><div><dt>Requests per second</dt><dd>{nf(per)}</dd><p>{peopleT[u]} × {n} ÷ 86,400 seconds</p></div><div><dt>At peak, 3 times more</dt><dd>{nf(per * 3)}</dd><p>evenings, sales, cricket finals</p></div><div><dt>New data per day</dt><dd>{bytes(day1)}</dd><p>{nf(people[u] * n * w / 100)} items</p></div><div><dt>In one year</dt><dd>{bytes(day1 * 365)}</dd><p>× 365, before copies</p></div></dl></div></div></section>
}

const plan: [string, string, string][] = [['Ask', '5 min', 'What must it do? For how many users? What can we leave out?'], ['Count', '3 min', 'Requests per second, data per year. Round everything.'], ['API', '3 min', 'Two to four calls, with what goes in and out.'], ['Data', '5 min', 'Tables and keys. SQL or NoSQL, and why.'], ['Draw', '10 min', 'Client, load balancer, servers, cache, database, queue.'], ['Dig deeper', '15 min', 'What breaks first? Fix it, and say what your fix costs.']]
const Recipe = () => <section className="band soft"><div className="wrap"><h2>The same 6 steps for every design question</h2><p className="lead">Most people fail because they start drawing at once. Say these steps out loud and follow them.</p><ol className="recipe">{plan.map(([a, t, b]) => <li key={a}><b>{a}</b><i>{t}</i><span>{b}</span></li>)}</ol></div></section>

function Theory({ s }: { s: Section }) {
  const [open, set] = useState<Set<number>>(new Set()), all = open.size === s.theory.length
  return <section className="band"><div className="wrap"><div className="titleRow"><h2>Short questions they ask in between</h2><button onClick={() => set(all ? new Set() : new Set(s.theory.map((_, i) => i)))}>{all ? 'Hide all answers' : 'Show all answers'}</button></div>
    <ul className="theory plain">{s.theory.map(([q, a], i) => <li key={q}><button aria-expanded={open.has(i)} onClick={() => set(o => { const n = new Set(o); n.has(i) ? n.delete(i) : n.add(i); return n })}>{q}<i>{open.has(i) ? '−' : '+'}</i></button>{open.has(i) && <div><p>{a}</p></div>}</li>)}</ul></div></section>
}

export function LearnHome({ s }: { s: Section }) {
  const p = useProgress(), key = `dsa-f-${s.key}`, [f, setF] = useState(() => readLocal(key, { q: '', must: '', st: '' })), set = (x: Partial<typeof f>) => { const n = { ...f, ...x }; setF(n); writeLocal(key, n) }
  const pl = useShots(useMemo(() => s.open.scene(), [s])), due = dueOf(p, s), first = s.questions.filter(q => q.ask1 === 1), done = s.questions.filter(q => statusOf(p, q.id) === 'remembered').length
  const list = s.questions.filter(q => learnMatches(q, f.q) && (!f.must || String(q.ask1) === f.must) && (!f.st || statusOf(p, q.id) === f.st as Status))
  return <>
    <section className="sqlHead"><div className="wrap openRow"><div><h1>{s.name}</h1><p className="lead">{s.lead}</p><p className="lead">{s.questions.length} questions, each with an animation, a spoken answer and a quiz.</p>
      <div className="row"><a className="btn fill" href={`#${link(first[0])}`}>Start with question 1</a><button onClick={() => go(link(randomOf(p, s), true))}>Test me</button></div>
      {due.length > 0 && <div className="dueBar"><b>{due.length} to repeat today</b><button onClick={() => go(link(due[0], true))}>Start</button></div>}</div>
      <Theatre pl={pl} steps={s.open.steps} end={s.open.end} name={s.open.title} /></div></section>
    <section className="band"><div className="wrap"><h2>Learn these {first.length} first</h2><p className="lead">They come up again and again in question lists for freshers and early jobs in India. Nobody can promise your exact question, but these cover the most ground.</p>
      <ol className="firsts">{first.map(q => <li key={q.id} className={`c-${groupOf(q).color}`}><a href={`#${link(q)}`}><b>{q.name}</b><span>{q.phrase}</span></a></li>)}</ol></div></section>
    {s.key === 'sd' && <><Recipe /><Estimate /></>}
    <section className="band soft"><div className="wrap"><h2>All {s.questions.length} questions</h2><p className="small">{done} of {s.questions.length} remembered</p>
      <div className="filters"><input id={`${s.key}-q`} type="search" placeholder={s.key === 'sd' ? 'Search: cache, UPI, WebSocket' : 'Search: deadlock, LRU, thread'} aria-label={`Search ${s.name} questions`} value={f.q} onChange={e => set({ q: e.target.value })} />
        <select aria-label="How common" value={f.must} onChange={e => set({ must: e.target.value })}><option value="">All questions</option><option value="1">Must know</option><option value="2">Very common</option>{s.questions.some(q => q.ask1 === 3) && <option value="3">Good to know</option>}</select>
        <select aria-label="Status" value={f.st} onChange={e => set({ st: e.target.value })}><option value="">Any status</option><option value="remembered">Remembered</option><option value="revise">To revise</option><option value="new">Not started</option></select><span className="small">{list.length} shown</span></div>
      {!list.length && <div className="nothing"><p>No question matches these filters.</p><button onClick={() => set({ q: '', must: '', st: '' })}>Clear filters</button></div>}
      {s.groups.map(g => { const qs = list.filter(q => q.group === g.id); return qs.length > 0 && <div key={g.id} className={`sqlGroup c-${g.color}`}><div className="gh"><Toon id={g.toon} /><div><h3>{g.name}</h3><p>{g.clue}{g.clue.endsWith('?') ? '' : '.'}</p></div></div><ul>{qs.map(q => <li key={q.id}><div className="sqlRow"><a href={`#${link(q)}`}><b>{q.name}</b><span>{q.phrase}</span></a>{q.ask1 === 1 && <span className="tag must">Must know</span>}<Level q={q} /><Mark id={q.id} /></div></li>)}</ul></div> })}</div></section>
    <Theory s={s} />
  </>
}

function Watch({ q }: { q: LearnQ }) {
  const [mode, setMode] = useState(0), pl = useShots(useMemo(() => q.scene(mode), [q, mode])), f = pl.frames[pl.i], used = useMemo(() => new Set(pl.frames.map(x => x.s)), [pl.frames])
  return <section>{q.modes && <div className="seg" role="group" aria-label="Which version to watch">{q.modes.map((m, i) => <button key={m} aria-pressed={i === mode} onClick={() => i === mode ? pl.replay() : setMode(i)}>{m}</button>)}</div>}
    <div className="learn wide2"><div><h2>{q.steps.length} steps</h2><ol className="steps">{q.steps.map((s, i) => <li key={s}><button className={f.s === i + 1 ? 'on' : ''} disabled={!used.has(i + 1)} onClick={() => { pl.play(false); pl.set(pl.frames.findIndex(x => x.s === i + 1)) }}><b>{i + 1}</b>{s}</button></li>)}</ol><p className="small">The step lights up as the animation reaches it. Click a step to jump there.</p></div>
      <Theatre pl={pl} steps={q.steps} end={q.phrase} name={q.modes?.[mode]} /></div></section>
}

const CodeBlock = ({ title, code }: { title: string; code: string }) => <section><h2>Code</h2><div className="code"><div className="bar2"><span>{title}</span><CopyButton text={code} /></div><div className="lines" tabIndex={0} aria-label={title}>{code.split('\n').map((l, i) => <div key={i} className="ln"><i>{i + 1}</i><code><Hl line={l} />{'\n'}</code></div>)}</div></div></section>

function Plan({ p }: { p: NonNullable<LearnQ['plan']> }) {
  return <section><h2>Your first ten minutes</h2><div className="planGrid">
    <div><h3>1. What it must do</h3><ul>{p.needs.map(x => <li key={x}>{x}</li>)}</ul></div>
    <div><h3>2. Rough numbers</h3><dl>{p.numbers.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>
    <div><h3>3. API</h3><ul className="mono">{p.api.map(x => <li key={x}>{x}</li>)}</ul></div>
    <div><h3>4. Data</h3><ul className="mono">{p.data.map(x => <li key={x}>{x}</li>)}</ul></div></div>
    <h3 className="why">Choices, and why</h3><ul className="choices">{p.choices.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul></section>
}

export function LearnPage({ q, test }: { q: LearnQ; test: boolean }) {
  const p = useProgress(), s = sectionOf(q), g = groupOf(q), [show, setShow] = useState(!test), i = s.questions.indexOf(q), prev = s.questions.at(i - 1)!, next = s.questions[(i + 1) % s.questions.length]
  const other = () => go(link(randomOf(p, s, q.id), true))
  return <article><header className={`qhead c-${g.color}`}><div className="wrap"><Toon id={g.toon} /><div><div className="row"><Level q={q} /><span className="tag">{g.name}</span><span className="tag">{often[q.ask1]}</span><Mark id={q.id} /></div>
    <h1>{q.name}</h1><p className="sqlAsk">{q.ask}</p>{show && <><p className="phrase">{q.phrase}</p><p>{q.picture}</p></>}</div></div></header>
    <div className="wrap qbody">
      {!show && <section className="results idle"><h2>Answer out loud first</h2><p>Take two minutes and speak as if someone sits in front of you. A drawing on paper helps. Then compare.</p><div className="toolbar"><button className="fill" onClick={() => setShow(true)}>Show the answer</button><button onClick={other}>Another question</button></div></section>}
      {show && <>
        <Watch q={q} key={q.id} />
        {q.plan && <Plan p={q.plan} />}
        {q.table && <section><h2>Side by side</h2><Table rows={q.table} /></section>}
        {q.code && <CodeBlock title={q.code[0]} code={q.code[1]} />}
        <section className="say"><h2>Say this in the interview</h2><blockquote>{q.say}</blockquote><p className="small">About {Math.round(q.say.split(' ').length / 2.6)} seconds when spoken at a normal pace.</p></section>
        <section className="facts two2 three"><div className="big c-orange"><span>Common mistake</span><p>{q.trap}</p></div>{q.follow.map(([a, b]) => <div key={a} className="big c-blue"><span>They may ask next: {a}</span><p>{b}</p></div>)}</section></>}
      <section><h2>Quick check</h2><div className="quiz pair" key={q.id}>{q.quiz.map(([a, ...o], k) => <Choice key={a} ask={a} options={o} seed={q.id + k * 100} />)}</div></section>
      <section className="end"><RateBar q={q} key={q.id} /><button onClick={other}>Test me on another</button></section>
      <nav className="pn" aria-label="Neighbouring questions"><a href={`#${link(prev)}`}><span>Previous</span><b>{prev.name}</b></a><a href={`#${link(next)}`}><span>Next</span><b>{next.name}</b></a></nav>
    </div></article>
}

export function LearnBand() {
  const p = useProgress()
  return <section className="band"><div className="wrap"><h2>System design and operating systems</h2><p className="lead">The rounds after the coding round. Every idea plays as a small animated story.</p><div className="learnBand">{Object.values(sections).map(s => { const due = dueOf(p, s).length; return <div key={s.key} className={`c-${s.key === 'sd' ? 'blue' : 'teal'}`}><Toon id={s.key === 'sd' ? 301 : 306} /><h3>{s.name}</h3>
    <ul>{s.questions.filter(q => q.ask1 === 1).filter((q, i) => s.key === 'os' ? [0, 3, 6, 9].includes(i) : ['load-balancer', 'caching', 'design-whatsapp', 'design-upi-payment'].includes(q.slug)).map(q => <li key={q.id}><a href={`#${link(q)}`}>{q.name}</a></li>)}</ul>
    <div className="row"><a className="btn fill" href={`#${s.key}`}>All {s.questions.length} questions</a>{due > 0 && <span>{due} to repeat today</span>}</div></div> })}</div></div></section>
}

export function LearnMeters() {
  const p = useProgress()
  return <>{Object.values(sections).map(s => <section key={s.key}><h2>{s.name}</h2><ul className="meters">{s.groups.map(g => { const n = s.questions.filter(q => q.group === g.id), k = n.filter(q => statusOf(p, q.id) === 'remembered').length; return <li key={g.id}><span>{g.name}</span><div className={`meter c-${g.color}`}><i style={{ width: `${100 * k / n.length}%` }} /></div><b>{k}/{n.length}</b></li> })}</ul></section>)}</>
}
