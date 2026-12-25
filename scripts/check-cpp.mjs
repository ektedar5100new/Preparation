// Compiles and runs all 75 solutions with g++ and with the in-browser Clang target's flags (C++17).
import { problems, parseCode } from '../src/data/index.ts'
import { program, readTests, testCount } from '../src/data/harness.ts'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { tmpdir } from 'node:os'
const run = promisify(execFile)
const dir = tmpdir() + '/dsa-cpp'; mkdirSync(dir, { recursive: true })
let bad = 0, total = 0
const one = async p => {
  const f = `${dir}/${p.id}`
  writeFileSync(f + '.cpp', program(p, parseCode(p.code).plain).source)
  try {
    await run('g++', ['-std=c++17', '-O1', '-fsanitize=address,undefined', '-o', f, f + '.cpp'], { maxBuffer: 1e8 })
    const { stdout } = await run(f, [], { timeout: 20000, env: { ...process.env, ASAN_OPTIONS: 'detect_leaks=0' } })
    const rows = readTests(stdout), fails = rows.filter(r => !r.ok)
    total += rows.length
    if (fails.length || rows.length !== testCount(p)) { bad++; console.log('FAIL', p.id, p.name, rows.length, testCount(p), fails) }
  } catch (e) { bad++; console.log('ERROR', p.id, p.name, (e.stderr || String(e)).slice(0, 900)) }
}
const q = [...problems]
await Promise.all([0, 1, 2].map(async () => { while (q.length) await one(q.shift()) }))

if (process.argv[2]) { // compare names and difficulty with the exported sheet
  const L = readFileSync(process.argv[2], 'utf8').split('\n').map(s => s.trim())
  const sheet = L.flatMap((s, i) => s === 'leetcode' ? [[L[i - 1], L[i + 1]]] : [])
  const diff = sheet.filter(([n, d], i) => problems[i].name !== n || problems[i].diff !== d)
  console.log('sheet entries', sheet.length, 'mismatches', diff)
}
console.log(`${problems.length - bad} of ${problems.length} solutions pass, ${total} tests`)
process.exit(bad ? 1 : 0)
