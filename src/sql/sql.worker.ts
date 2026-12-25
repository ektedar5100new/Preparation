/// <reference lib="webworker" />
// Runs one query on a fresh copy of the sample database. The page kills this worker if a query takes too long.
import initSqlJs from 'sql.js/dist/sql-wasm-inline.js'
import { schema, seedA, seedB } from './db'
export {}
const ctx = globalThis as unknown as { postMessage(m: unknown): void; onmessage: ((e: MessageEvent<{ id: number; set: 'A' | 'B'; sql: string; after?: string }>) => void) | null }
const engine = initSqlJs()
ctx.onmessage = async ({ data: { id, set, sql, after } }) => {
  try {
    const SQL = await engine, db = new SQL.Database()
    try {
      db.exec(schema); db.exec(set === 'A' ? seedA : seedB)
      let out = db.exec(sql)
      const changes = !out.length
      if (after) out = db.exec(after)
      const last = out[out.length - 1]
      ctx.postMessage({ id, cols: last?.columns ?? [], rows: (last?.values ?? []).slice(0, 500), total: last?.values.length ?? 0, changes })
    } finally { db.close() }
  } catch (e) { ctx.postMessage({ id, error: String((e as Error).message ?? e) }) }
}
