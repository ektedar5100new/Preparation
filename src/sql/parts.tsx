import { useEffect, useMemo, useState } from 'react'
import { shown } from './questions'
import { run, stage, type Cell, type Out, type Table } from './run'
import type { SqlQ } from './types'

const kw = new Set('select from where group by having order limit offset join inner left right full outer cross on as and or not in exists is null between like union all distinct case when then else end with recursive over partition asc desc insert into values update set delete create table primary key'.split(' '))
export function SqlHl({ code }: { code: string }) {
  return <>{[...code.matchAll(/('(?:[^'])*')|(--.*$)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/gm)].map((m, i) => {
    const t = m[0], c = m[1] ? 'st' : m[2] ? 'cm' : m[3] ? 'nu' : m[4] ? kw.has(t.toLowerCase()) && (t === t.toUpperCase()) ? 'kw' : code[m.index + t.length] === '(' && t === t.toUpperCase() ? 'fn' : '' : ''
    return c ? <span key={i} className={c}>{t}</span> : t
  })}</>
}
export const SqlBlock = ({ code }: { code: string }) => <pre className="sqlBlock" tabIndex={0}><code><SqlHl code={code} /></code></pre>

const fmt = (v: Cell) => typeof v === 'number' && !Number.isInteger(v) ? String(Math.round(v * 100) / 100) : String(v)
export function Grid({ t, label }: { t: Out | null; label?: string }) {
  if (!t) return <p className="small">Running the query</p>
  if ('error' in t) return <p className="sqlErr">{t.error}</p>
  const k = t.cols.indexOf('_'), cols = t.cols.filter(c => c !== '_')
  if (!t.rows.length) return <p className="emptySet">No rows</p>
  return <div className="gridWrap" tabIndex={0} role="region" aria-label={label ?? 'Query result'}><table className="sqlT"><thead><tr>{cols.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
    <tbody>{t.rows.slice(0, 60).map((r, i) => <tr key={i} className={k < 0 ? '' : r[k] === 1 ? 'yes' : r[k] === 2 ? 'odd' : 'off'}>{r.filter((_, j) => j !== k).map((v, j) => <td key={j} className={v === null ? 'nul' : typeof v === 'number' ? 'num' : ''}>{v === null ? 'NULL' : fmt(v)}</td>)}</tr>)}</tbody></table>
    {t.total > 60 && <p className="small">Showing 60 of {t.total} rows</p>}</div>
}
export const Rows = ({ t }: { t: Out | null }) => t && !('error' in t) && t.rows.length ? <span className="small">{t.total} row{t.total > 1 ? 's' : ''}</span> : null

export function useRun(sql: string, after?: string) {
  const [t, set] = useState<Out | null>(null)
  useEffect(() => { let live = true; stage(sql, after).then(x => live && set(x)); return () => { live = false } }, [sql, after])
  return t
}

/** The query grows step by step, and each stage really runs. */
export function Build({ q }: { q: SqlQ }) {
  const [i, setI] = useState(0), [play, setPlay] = useState(false), n = q.build.length, [note, sql] = q.build[i], t = useRun(sql, q.after)
  useEffect(() => { setI(0); setPlay(false) }, [q.id])
  useEffect(() => { if (!play) return; if (i >= n - 1) { setPlay(false); return } const x = setTimeout(() => setI(i + 1), 3200); return () => clearTimeout(x) }, [play, i, n])
  return <div className="stage sqlStage"><div className="given">Stage {i + 1} of {n}. These results come from the live database.</div>
    <p className="note">{note}</p><div className="twoUp"><SqlBlock code={shown(sql)} /><div><Grid t={t} /><Rows t={t} /></div></div>
    <div className="controls"><button onClick={() => { setPlay(false); setI(i - 1) }} disabled={i === 0}>Previous</button>
      <button className="main" onClick={() => { if (i === n - 1) setI(0); setPlay(!play) }}>{play ? 'Pause' : i === n - 1 ? 'Replay' : 'Play'}</button>
      <button onClick={() => { setPlay(false); setI(i + 1) }} disabled={i === n - 1}>Next</button>
      <span className="dots">{q.build.map((_, k) => <button key={k} className={k === i ? 'on' : ''} aria-label={`Stage ${k + 1}`} onClick={() => { setPlay(false); setI(k) }} />)}</span></div></div>
}

const E = [[1, 'Asha', null, null], [2, 'Ravi', 1, 1], [3, 'Meera', 2, 1], [4, 'Kabir', 1, 2], [5, 'Zoya', 1, 2], [6, 'Arjun', 1, 2], [7, 'Sana', 2, 3], [8, 'Imran', 2, 3], [9, 'Neha', 3, 1], [10, 'Vikram', 3, 9]] as [number, string, number | null, number | null][]
const D = [[1, 'Engineering'], [2, 'Sales'], [3, 'HR'], [4, 'Legal']] as [number, string][]
const hue = ['#8465EE', '#2F8BE8', '#1FA36B', '#EE8B1B', '#DB5388', '#0E99A5']
const kinds = {
  self: ['Self join', 'employee e meets a second copy, employee m. The line follows manager_id.', 'SELECT e.name AS employee, m.name AS manager\nFROM employee e\nJOIN employee m ON e.manager_id = m.id'],
  inner: ['INNER', 'Only rows with a match on both sides stay.', 'SELECT e.name AS employee, d.name AS department\nFROM employee e\nJOIN department d ON e.dept_id = d.id'],
  left: ['LEFT', 'Every employee stays. Asha has no department, so she gets NULL.', 'SELECT e.name AS employee, d.name AS department\nFROM employee e\nLEFT JOIN department d ON e.dept_id = d.id'],
  right: ['RIGHT', 'Every department stays. Legal has nobody, so it gets NULL.', 'SELECT e.name AS employee, d.name AS department\nFROM employee e\nRIGHT JOIN department d ON e.dept_id = d.id'],
  full: ['FULL', 'Both sides stay, matched or not. MySQL needs LEFT, UNION, RIGHT for this.', 'SELECT e.name AS employee, d.name AS department\nFROM employee e\nFULL JOIN department d ON e.dept_id = d.id'],
  cross: ['CROSS', 'No condition: every employee meets every department.', 'SELECT e.name AS employee, d.name AS department\nFROM employee e\nCROSS JOIN department d'],
} as const
type Kind = keyof typeof kinds

/** Shows which rows shake hands in each kind of join. */
export function JoinExplorer() {
  const [k, set] = useState<Kind>('self'), [hot, setHot] = useState<number | null>(null), [name, text, sql] = kinds[k], t = useRun(sql)
  const right = k === 'self' ? E.map(e => [e[0], e[1]] as [number, string]) : D, H = 34, tall = E.length * H + 34
  const ry = (i: number) => k === 'self' ? 44 + i * H : 44 + (i + .5) * (E.length * H / D.length) - H / 2
  const links = useMemo(() => E.flatMap((e, i) => right.flatMap((r, j) => (k === 'cross' || (k === 'self' ? e[3] : e[2]) === r[0]) ? [[i, j] as const] : [])), [k])
  const L = new Set(links.map(l => l[0])), R = new Set(links.map(l => l[1])), keepL = k === 'left' || k === 'full', keepR = k === 'right' || k === 'full'
  const cls = (has: boolean, keep: boolean) => has ? '' : keep ? 'kept' : 'gone'
  return <div className="jx"><div className="seg" role="tablist" aria-label="Kind of join">{(Object.keys(kinds) as Kind[]).map(x => <button key={x} role="tab" aria-selected={k === x} onClick={() => { set(x); setHot(null) }}>{kinds[x][0]}</button>)}</div>
    <p className="jxText">{text}</p>
    <div className="jxBody"><svg viewBox={`0 0 460 ${tall + 14}`} className="draw" role="img" aria-label={`${name}: lines connect the matching rows`}>
      <text className="cap2" x="85" y="16">employee e</text><text className="cap2" x="375" y="16">{k === 'self' ? 'employee m' : 'department d'}</text>
      {links.map(([i, j]) => <path key={`${k}${i}-${j}`} d={`M160 ${44 + i * H}C230 ${44 + i * H} 230 ${ry(j)} 300 ${ry(j)}`} fill="none" stroke={hue[j % 6]} strokeWidth={hot === i ? 5 : k === 'cross' ? 1.3 : 2.6} opacity={hot === null || hot === i ? (k === 'cross' ? .6 : .9) : .15} />)}
      {E.map((e, i) => <g key={i} className={`jr ${cls(L.has(i), keepL)}`} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)} onClick={() => setHot(hot === i ? null : i)}><rect x="10" y={30 + i * H} width="150" height="28" rx="8" /><text x="22" y={45 + i * H} className="lft">{e[1]}</text><text x="150" y={45 + i * H} className="rgt">{(k === 'self' ? e[3] : e[2]) ?? 'NULL'}</text></g>)}
      {right.map((r, j) => <g key={j} className={`jr ${cls(R.has(j), keepR)}`}><rect x="300" y={ry(j) - 14} width="150" height="28" rx="8" style={{ stroke: R.has(j) ? hue[j % 6] : undefined }} /><text x="312" y={ry(j) + 1} className="lft">{r[0]}</text><text x="438" y={ry(j) + 1} className="rgt">{r[1]}</text></g>)}
    </svg><div className="jxOut"><SqlBlock code={sql} /><Grid t={t} label={`${name} result`} /><Rows t={t} /></div></div>
    <p className="small">Left: the number is {k === 'self' ? 'manager_id' : 'dept_id'}. Right: the number is id. Orange rows stay with NULL, faded rows are dropped. Tap an employee to follow the line.</p></div>
}

const src: Record<string, string> = { employee: 'SELECT * FROM employee', department: 'SELECT * FROM department', sale: 'SELECT * FROM sale', attendance: 'SELECT * FROM attendance', applicant: 'SELECT * FROM applicant' }
export const tablesOf = (q: SqlQ) => Object.keys(src).filter(n => new RegExp(`\\b(FROM|JOIN|UPDATE)\\s+${n}\\b`).test(q.answers[0][1]))
function One({ n }: { n: string }) { return <div><h4>{n}</h4><Grid t={useRun(src[n])} label={`Table ${n}`} /></div> }
export const DataTables = ({ names }: { names: string[] }) => <div className="dataTables">{names.map(n => <One key={n} n={n} />)}</div>
export const allTables = Object.keys(src)
export { run, type Table }
