import { runnable } from './questions'
import type { SqlQ } from './types'

export type Cell = string | number | null
export interface Table { cols: string[]; rows: Cell[][]; total: number; changes?: boolean }
export type Out = Table | { error: string }

let worker: Worker | null = null, seq = 0
const waiting = new Map<number, (o: Out) => void>()
const cache = new Map<string, Promise<Out>>()

/** Runs SQL on sample company A or B. Every call starts from fresh tables. */
export function run(set: 'A' | 'B', sql: string, after?: string): Promise<Out> {
  if (!worker) {
    worker = new Worker(new URL('./sql.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => { waiting.get(data.id)?.(data); waiting.delete(data.id) }
    worker.onerror = e => { e.preventDefault?.(); stop('The SQL engine could not start in this browser.') }
  }
  const id = ++seq
  return new Promise(done => {
    const t = setTimeout(() => stop('The query ran for more than 8 seconds, so it was stopped. Look for a missing join condition or an endless recursion.'), 8000)
    waiting.set(id, o => { clearTimeout(t); done(o) })
    worker!.postMessage({ id, set, sql, after })
  })
}
function stop(error: string) { worker?.terminate(); worker = null; const all = [...waiting.values()]; waiting.clear(); cache.clear(); all.forEach(f => f({ error })) }

const isChange = (s: string) => /^\s*(update|delete|insert)/i.test(s)
/** Cached run for the lesson stages. */
export function stage(sql: string, after?: string): Promise<Out> {
  const k = sql + '|' + after
  if (!cache.has(k)) cache.set(k, run('A', runnable(sql), isChange(sql) ? after : undefined))
  return cache.get(k)!
}

const norm = (v: Cell) => v === null ? '\0' : typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(v) ? String(Math.round(Number(v) * 100) / 100) : String(v)
const flat = (t: Table, ordered?: boolean) => { const r = t.rows.map(x => x.map(norm).join('\x01')); return (ordered ? r : r.sort()).join('\x02') }

export type Verdict =
  | { kind: 'error'; text: string }
  | { kind: 'ok' }
  | { kind: 'wrong'; set: 'A' | 'B'; why: string; mine: Table; want: Table }

/** Compares the student's result with the reference result on both companies. */
export async function check(q: SqlQ, sql: string): Promise<Verdict> {
  for (const set of ['A', 'B'] as const) {
    const [want, mine] = [await run(set, q.answers[0][1], q.after), await run(set, sql, q.after)]
    if ('error' in mine) return { kind: 'error', text: mine.error }
    if ('error' in want) return { kind: 'error', text: want.error }
    if (flat(want, q.ordered) === flat(mine, q.ordered) && (mine.cols.length === want.cols.length || !mine.rows.length)) continue
    const why = mine.cols.length !== want.cols.length ? (mine.cols.length ? `Your result has ${mine.cols.length} column${mine.cols.length > 1 ? 's' : ''}. The question needs ${want.cols.length}: ${want.cols.join(', ')}.` : 'Your query returned nothing.')
      : q.ordered && flat(want) === flat(mine) ? 'The rows are right, but the order is not.'
        : mine.rows.length !== want.rows.length ? `You have ${mine.total} row${mine.total === 1 ? '' : 's'}. There should be ${want.total}.` : 'The number of rows is right, but some values are different. Also check the order of your columns.'
    return { kind: 'wrong', set, why, mine, want }
  }
  return { kind: 'ok' }
}
