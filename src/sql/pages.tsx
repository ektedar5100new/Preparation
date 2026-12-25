import { useMemo, useState } from 'react'
import { CopyButton } from '../components/Code'
import { Mark, RateBar, Toon } from '../components/bits'
import { day, readLocal, statusOf, useProgress, writeLocal, type Progress, type Status } from '../lib/store'
import { go } from '../lib/ui'
import { Build, DataTables, Grid, JoinExplorer, Rows, SqlBlock, SqlHl, allTables, tablesOf } from './parts'
import { groups, sqlQuestions, theory } from './questions'
import { check, run, type Out, type Verdict } from './run'
import type { SqlQ } from './types'

const groupOf = Object.fromEntries(groups.map((g, i) => [g.id, { ...g, toon: 101 + i }]))
const often = { 1: 'Must know', 2: 'Very common', 3: 'Good to know' } as const
export const sqlMatches = (q: SqlQ, s: string) => { const x = s.trim().toLowerCase(); return !x || ['sql', q.name, q.phrase, q.ask, groupOf[q.group].name, q.answers.map(a => a[0]).join(' ')].join(' ').toLowerCase().includes(x) }
export const sqlDue = (p: Progress) => sqlQuestions.filter(q => p.cards[q.id] && p.cards[q.id].due <= day())
const randomSql = (p: Progress, not?: number) => { const bag = sqlQuestions.filter(q => q.id !== not).flatMap(q => Array(statusOf(p, q.id) === 'revise' ? 4 : statusOf(p, q.id) === 'new' ? 4 - q.ask1 : 1).fill(q) as SqlQ[]); return bag[Math.floor(Math.random() * bag.length)] }
const Level = ({ q }: { q: SqlQ }) => <span className={`diff ${q.level}`}>{q.level}</span>

function Item({ q }: { q: SqlQ }) {
  const [open, set] = useState(false)
  return <li className={open ? 'open' : ''}><div className="sqlRow"><a href={`#sql-${q.slug}`}><b>{q.name}</b><span>{q.phrase}</span></a>{q.ask1 === 1 && <span className="tag must">Must know</span>}<Level q={q} /><Mark id={q.id} /><button onClick={() => set(!open)} aria-expanded={open}>{open ? 'Hide' : 'Solution'}</button></div>
    {open && <div className="peek"><p>{q.ask}</p><SqlBlock code={q.answers[0][1]} /></div>}</li>
}

function Theory() {
  const [open, set] = useState<Set<number>>(new Set()), all = open.size === theory.length
  return <section className="band soft"><div className="wrap"><div className="titleRow"><h2>Quick theory questions</h2><button onClick={() => set(all ? new Set() : new Set(theory.map((_, i) => i)))}>{all ? 'Hide all answers' : 'Show all answers'}</button></div>
    <ul className="theory">{theory.map(([q, a, x], i) => <li key={q}><button aria-expanded={open.has(i)} onClick={() => set(s => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n })}>{q}<i>{open.has(i) ? '−' : '+'}</i></button>{open.has(i) && <div><p>{a}</p><p className="small">{x}</p></div>}</li>)}</ul></div></section>
}

export function SqlHome() {
  const p = useProgress(), [f, setF] = useState(() => readLocal('dsa-f-sql', { q: '', must: '', st: '' })), due = sqlDue(p), done = sqlQuestions.filter(q => statusOf(p, q.id) === 'remembered').length
  const set = (x: Partial<typeof f>) => { const n = { ...f, ...x }; setF(n); writeLocal('dsa-f-sql', n) }
  const list = useMemo(() => sqlQuestions.filter(q => sqlMatches(q, f.q) && (!f.must || String(q.ask1) === f.must) && (!f.st || statusOf(p, q.id) === f.st as Status)), [f, p])
  const first = sqlQuestions.filter(q => q.ask1 === 1)
  return <>
    <section className="sqlHead"><div className="wrap"><div className="titleRow"><div><h1>SQL interview questions</h1><p className="lead">{sqlQuestions.length} queries and {theory.length} theory questions, all about one company: employees, managers, departments and salaries.</p></div>
      <div className="row"><button className="fill" onClick={() => go(`sqltest-${randomSql(p).slug}`)}>Test me on SQL</button><a className="btn" href="#sql-second-highest-salary">Start with question 1</a></div></div>
      <JoinExplorer /></div></section>
    <section className="band"><div className="wrap"><h2>Learn these {first.length} first</h2><p className="lead">These come up again and again in fresher question lists. Nobody can promise your exact question, but if you can write these without looking, most others feel familiar.</p>
      <ol className="firsts">{first.map(q => <li key={q.id} className={`c-${groupOf[q.group].color}`}><a href={`#sql-${q.slug}`}><b>{q.name}</b><span>{q.phrase}</span></a></li>)}</ol>
      {due.length > 0 && <div className="dueBar"><b>{due.length} SQL question{due.length > 1 ? 's' : ''} to repeat today</b><button onClick={() => go(`sqltest-${due[0].slug}`)}>Start</button></div>}</div></section>
    <section className="band soft"><div className="wrap"><h2>All {sqlQuestions.length} queries</h2><p className="small">{done} of {sqlQuestions.length} remembered</p>
      <div className="filters"><input id="sql-q" type="search" placeholder="Search: salary, self join, LAG, LIMIT" aria-label="Search SQL questions" value={f.q} onChange={e => set({ q: e.target.value })} />
        <select id="sql-m" aria-label="How common" value={f.must} onChange={e => set({ must: e.target.value })}><option value="">All questions</option><option value="1">Must know</option><option value="2">Very common</option><option value="3">Good to know</option></select>
        <select id="sql-s" aria-label="Status" value={f.st} onChange={e => set({ st: e.target.value })}><option value="">Any status</option><option value="remembered">Remembered</option><option value="revise">To revise</option><option value="new">Not started</option></select><span className="small">{list.length} shown</span></div>
      {!list.length && <div className="nothing"><p>No SQL question matches these filters.</p><button onClick={() => set({ q: '', must: '', st: '' })}>Clear filters</button></div>}
      {groups.map(g => { const qs = list.filter(q => q.group === g.id); return qs.length > 0 && <div key={g.id} className={`sqlGroup c-${g.color}`}><div className="gh"><Toon id={groupOf[g.id].toon} /><div><h3>{g.name}</h3><p>{g.clue}{g.clue.endsWith('?') ? '' : '.'}</p></div></div><ul>{qs.map(q => <Item key={q.id} q={q} />)}</ul></div> })}</div></section>
    <section className="band"><div className="wrap"><h2>The company database</h2><p className="lead">Learn these five small tables once. Every question uses them.</p><DataTables names={allTables} /></div></section>
    <Theory />
  </>
}

function TryIt({ q, blank = false }: { q: SqlQ; blank?: boolean }) {
  const key = `dsa-sql-${q.slug}`, [code, setCode] = useState(() => blank ? '' : readLocal(key, '')), [out, setOut] = useState<Out | null>(null), [v, setV] = useState<Verdict | null>(null), [busy, setBusy] = useState(false)
  const edit = (s: string) => { setCode(s); writeLocal(key, s) }
  const act = async (f: () => Promise<void>) => { if (!code.trim() || busy) return; setBusy(true); setV(null); setOut(null); await f(); setBusy(false) }
  const runIt = () => act(async () => setOut(await run('A', code, q.after && /^\s*(update|delete|insert)/i.test(code) ? q.after : undefined)))
  const checkIt = () => act(async () => setV(await check(q, code)))
  return <section id="try"><h2>Write it yourself</h2><p className="small">{q.ordered ? 'The order of rows matters here. ' : 'Rows can be in any order. '}Column names are free, but keep the column order from the question.</p>
    <div className="sqlEdit"><pre aria-hidden="true"><SqlHl code={code + '\n'} /></pre><textarea id="sql-editor" value={code} onChange={e => edit(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" aria-label={`Your SQL for ${q.name}`} placeholder={q.after ? 'UPDATE or DELETE ...' : 'SELECT ...'} rows={Math.max(7, code.split('\n').length + 1)}
      onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); checkIt() } }} /></div>
    <div className="toolbar"><button className="fill" onClick={checkIt} disabled={busy || !code.trim()}>Check my answer</button><button onClick={runIt} disabled={busy || !code.trim()}>Just run it</button><button onClick={() => { edit(''); setOut(null); setV(null) }}>Clear</button></div>
    {out && <div className="results idle"><h3>{q.after && !('error' in out) && /^\s*(update|delete|insert)/i.test(code) ? 'The table after your query' : 'Your result'}</h3><Grid t={out} /><Rows t={out} /></div>}
    {v && <div className={`results ${v.kind === 'ok' ? 'good' : 'bad'}`} role="status">{v.kind === 'ok' ? <><h3>Correct</h3><p>Your query gives the right rows for this company and for a second one with other people and other ties.</p></>
      : v.kind === 'error' ? <><h3>The query does not run</h3><p className="sqlErr">{v.text}</p>{/no such function/.test(v.text) && <p>This page uses SQLite, so functions that only MySQL has, such as DATE_FORMAT, do not work here.</p>}</>
        : <><h3>Not yet</h3><p>{v.set === 'B' ? 'It works for this company, but not for a second one with other people and other ties. ' : ''}{v.why}</p><p>Watch out: {q.trap}</p><div className="twoUp"><div><h4>You got</h4><Grid t={v.mine} /></div><div><h4>Expected</h4><Grid t={v.want} /></div></div></>}</div>}
  </section>
}

export function SqlPage({ q, test }: { q: SqlQ; test: boolean }) {
  const p = useProgress(), g = groupOf[q.group], [show, setShow] = useState(!test), [way, setWay] = useState(0), i = sqlQuestions.indexOf(q), prev = sqlQuestions.at(i - 1)!, next = sqlQuestions[(i + 1) % sqlQuestions.length]
  const ans = q.answers[Math.min(way, q.answers.length - 1)]
  return <article><header className={`qhead c-${g.color}`}><div className="wrap"><Toon id={g.toon} /><div><div className="row"><Level q={q} /><span className="tag">{g.name}</span><span className="tag">{often[q.ask1]}</span><Mark id={q.id} /></div>
    <h1>{q.name}</h1><p className="sqlAsk">{q.ask}</p>{show && <p className="phrase">{q.phrase}</p>}</div></div></header>
    <div className="wrap qbody">
      <details className="given2" open={test}><summary>See the tables</summary><DataTables names={tablesOf(q)} /></details>
      {!show && <><TryIt q={q} key={q.id} blank /><div className="row"><button className="fill" onClick={() => setShow(true)}>Show steps and solution</button><button onClick={() => go(`sqltest-${randomSql(p, q.id).slug}`)}>Another question</button></div></>}
      {show && <>
        <section className="learn"><div><h2>{q.steps.length} steps</h2><ol className="plainSteps big2">{q.steps.map(s => <li key={s}>{s}</li>)}</ol></div><Build q={q} /></section>
        <section><h2>Solution</h2>{q.answers.length > 1 && <div className="seg" role="tablist" aria-label="Ways to solve it">{q.answers.map(([l], k) => <button key={l} role="tab" aria-selected={k === way} onClick={() => setWay(k)}>{l}</button>)}</div>}
          <div className="code"><div className="bar2"><span>{ans[0]}</span><CopyButton text={ans[1]} label="Copy query" /></div><SqlBlock code={ans[1]} /></div>{q.note && <p className="small">{q.note}</p>}</section>
        <section className="facts two2"><div className="big c-orange"><span>Common mistake</span><p>{q.trap}</p></div><div className="big c-blue"><span>They may ask next: {q.follow[0]}</span><p>{q.follow[1]}</p></div></section>
        <section className="say"><h2>Say this in the interview</h2><blockquote>{q.say}</blockquote></section>
        <TryIt q={q} key={q.id} /></>}
      <section className="end"><RateBar q={q} key={q.id} /><button onClick={() => go(`sqltest-${randomSql(p, q.id).slug}`)}>Test me on another</button></section>
      <nav className="pn" aria-label="Neighbouring questions"><a href={`#sql-${prev.slug}`}><span>Previous</span><b>{prev.name}</b></a><a href={`#sql-${next.slug}`}><span>Next</span><b>{next.name}</b></a></nav>
    </div></article>
}

export function SqlBand() {
  const p = useProgress(), due = sqlDue(p).length, five = ['second-highest-salary', 'employee-earning-more-than-manager', 'employee-with-manager-name', 'top-3-salaries-in-each-department', 'duplicate-emails']
  return <section className="band sqlBand"><div className="wrap"><div><h2>Ready for the SQL round too</h2><p className="lead">One company, {sqlQuestions.length} queries. Self joins, second highest salary, window functions and more, with a live database to practise on.</p><div className="row"><a className="btn fill" href="#sql">Open SQL questions</a>{due > 0 && <span>{due} to repeat today</span>}</div></div>
    <ol>{five.map(s => { const q = sqlQuestions.find(x => x.slug === s)!; return <li key={s}><a href={`#sql-${s}`}><b>{q.name}</b><span>{q.phrase}</span></a></li> })}</ol></div></section>
}
export function SqlMeters() {
  const p = useProgress()
  return <section><h2>SQL questions</h2><ul className="meters">{groups.map(g => { const n = sqlQuestions.filter(q => q.group === g.id), k = n.filter(q => statusOf(p, q.id) === 'remembered').length; return <li key={g.id}><span>{g.name.replace(/ \(.*/, '')}</span><div className={`meter c-${g.color}`}><i style={{ width: `${100 * k / n.length}%` }} /></div><b>{k}/{n.length}</b></li> })}</ul><p className="small">SQL has its own count. It is not part of the 75.</p></section>
}
