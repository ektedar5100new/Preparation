// Compiles and runs all 75 solutions and the 21 sorts with g++ and with the in-browser Clang target's flags (C++17).
import { problems, sorts, parseCode } from '../src/data/index.ts'
import { preamble, program, readTests, testCount } from '../src/data/harness.ts'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { existsSync, renameSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { availableParallelism, tmpdir } from 'node:os'
const run = promisify(execFile)
const dir = tmpdir() + '/dsa-cpp'; mkdirSync(dir, { recursive: true })
const flags = ['-std=c++17', '-O1', '-fsanitize=address,undefined']
// parsing the standard headers is most of the work, so do it once
writeFileSync(`${dir}/std.h`, preamble.split('\n').filter(l => l.startsWith('#include')).join('\n') + '\n')
await run('g++', [...flags, '-x', 'c++-header', `${dir}/std.h`, '-o', `${dir}/std.h.gch`])
const version = (await run('g++', ['--version'])).stdout
let bad = 0, total = 0
const one = async p => {
  // the same source, flags and compiler give the same binary, so only changed ones are compiled. The tests always run.
  const { source } = program(p, parseCode(p.code).plain), f = `${dir}/${p.id}-${createHash('sha1').update(version + flags + source).digest('hex').slice(0, 12)}`
  try {
    if (!existsSync(f)) {
      writeFileSync(f + '.cpp', source)
      await run('g++', [...flags, '-include', `${dir}/std.h`, '-o', f + '.part', f + '.cpp'], { maxBuffer: 1e8 })
      renameSync(f + '.part', f)
    }
    const { stdout } = await run(f, [], { timeout: 20000, env: { ...process.env, ASAN_OPTIONS: 'detect_leaks=0' } })
    const rows = readTests(stdout), fails = rows.filter(r => !r.ok)
    total += rows.length
    if (fails.length || rows.length !== testCount(p)) { bad++; console.log('FAIL', p.id, p.name, rows.length, testCount(p), fails) }
  } catch (e) { bad++; console.log('ERROR', p.id, p.name, (e.stderr || String(e)).slice(0, 900)) }
}
const all = [...problems, ...sorts], q = [...all]
await Promise.all(Array.from({ length: Math.max(3, Math.min(6, availableParallelism() - 2)) }, (_, i) => i).map(async () => { while (q.length) await one(q.shift()) }))

if (process.argv[2]) { // compare names and difficulty with the exported sheet
  const L = readFileSync(process.argv[2], 'utf8').split('\n').map(s => s.trim())
  const sheet = L.flatMap((s, i) => s === 'leetcode' ? [[L[i - 1], L[i + 1]]] : [])
  const diff = sheet.filter(([n, d], i) => problems[i].name !== n || problems[i].diff !== d)
  console.log('sheet entries', sheet.length, 'mismatches', diff)
}
console.log(`${all.length - bad} of ${all.length} solutions pass, ${total} tests`)
process.exit(bad ? 1 : 0)
