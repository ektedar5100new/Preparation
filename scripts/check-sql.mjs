// Runs every SQL answer on SQLite (the engine in the page) and, if a server is running, on MySQL 8,
// with both sample databases. All ways of solving a question must return the same rows.
import initSqlJs from 'sql.js/dist/sql-wasm-inline.js'
import { execFileSync } from 'node:child_process'
import { schema, seedA, seedB } from '../src/sql/db.ts'
import { sqlQuestions, runnable, shown, theory } from '../src/sql/questions.ts'
const SQL = await initSqlJs()
const args = process.argv.slice(2), mysqlArgs = args[0] === 'mysql' ? args.slice(1) : null
const norm = v => v === null || v === 'NULL' ? 'NULL' : /^-?\d+(\.\d+)?$/.test(String(v)) ? String(Math.round(Number(v) * 100) / 100) : String(v)
const table = (rows, ordered) => { const r = rows.map(x => x.map(norm).join(' | ')); return ordered ? r : r.sort() }
const lite = (seed, sql, after) => { const db = new SQL.Database(); db.exec(schema); db.exec(seed); let r = db.exec(sql); if (after) r = db.exec(after); const out = r[0] ? r[0].values : []; db.close(); return out }
const my = (seed, sql, after) => {
  const s = `DROP DATABASE IF EXISTS chk; CREATE DATABASE chk; USE chk;\n${schema}\n${seed}\n${after ? `${sql.replace(/;?\s*$/, ';')}\n${after}` : sql};`
  const out = execFileSync('mysql', [...mysqlArgs, '--batch', '--skip-column-names', '--default-character-set=utf8mb4'], { input: s, stdio: ['pipe', 'pipe', 'pipe'] }).toString()
  return out.split('\n').filter(Boolean).map(l => l.split('\t'))
}
let bad = 0, runs = 0
const fail = (...m) => { bad++; console.log('FAIL', ...m) }
const only = (l, w) => l.includes(w)
for (const q of sqlQuestions) {
  let same = 0; const ref = []
  for (const [n, seed] of [['A', seedA], ['B', seedB]]) {
    const want = table(lite(seed, q.answers[0][1], q.after), q.ordered); ref.push(want.join('\n'))
    if (!want.length) fail(q.name, n, 'empty result')
    for (const [label, sql] of q.answers) {
      if (!only(label, 'MySQL only')) { runs++; try { const got = table(lite(seed, sql, q.after), q.ordered); if (got.join('\n') !== want.join('\n')) fail(q.name, label, n, 'SQLite', got, want) } catch (e) { fail(q.name, label, 'SQLite', String(e)) } }
      if (mysqlArgs && !only(label, 'not in MySQL')) { runs++; try { const got = table(my(seed, sql, q.after), q.ordered); if (got.join('\n') !== want.join('\n')) fail(q.name, label, n, 'MySQL', got, want) } catch (e) { fail(q.name, label, 'MySQL', String(e.stderr || e).slice(0, 300)) } }
    }
    for (const [note, sql] of q.build) { try { lite(seed, runnable(sql)) } catch (e) { fail(q.name, 'stage', note, String(e)) } if (mysqlArgs && n === 'A') try { my(seed, shown(sql)) } catch (e) { fail(q.name, 'stage MySQL', note, String(e.stderr || e).slice(0, 200)) } }
  }
  const last = q.build.at(-1)[1], end = table(lite(seedA, shown(last), q.after), q.ordered)
  if (end.join('\n') !== ref[0]) fail(q.name, 'last stage differs from the answer', end, ref[0])
  if (ref[0] === ref[1] && !['Employees without a manager'].some(x => q.name.startsWith(x))) fail(q.name, 'both databases give the same result')
  if (args.includes('-v') || process.env.V) console.log(`\n${q.id} ${q.name}\n  A: ${ref[0].split('\n').join('\n     ')}`)
}
console.log(`${sqlQuestions.length} questions, ${theory.length} theory cards, ${runs} answer runs, ${bad} problems`)
process.exit(bad ? 1 : 0)
