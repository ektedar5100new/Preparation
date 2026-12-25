import type { Problem } from '../data'
import { program, readTests, testCount, type TestRow } from '../data/harness'

export const COMPILER_MB = 25
export type Verdict =
  | { kind: 'tests'; rows: TestRow[]; total: number; crash?: string }
  | { kind: 'compile'; errors: { line?: number; text: string }[]; raw: string }
  | { kind: 'timeout'; rows: TestRow[]; total: number }
  | { kind: 'unavailable'; reason: string }

let worker: Worker | null = null
let busy = false

/** Compiles the student's code together with the tests, runs it, and reports what really happened. */
export async function runCpp(p: Problem, code: string, onState: (s: string) => void): Promise<Verdict> {
  if (busy) return { kind: 'unavailable', reason: 'The compiler is still working on the last run.' }
  if (typeof WebAssembly === 'undefined' || typeof DecompressionStream === 'undefined')
    return { kind: 'unavailable', reason: 'This browser is too old to run the C++ compiler.' }
  busy = true
  try {
    const { source, offset } = program(p, code)
    onState(worker ? 'Compiling' : 'Getting the C++ compiler ready')
    worker ??= new Worker(new URL('./compile.worker.ts', import.meta.url), { type: 'module' })
    const w = worker
    const res = await new Promise<{ type: string; wasm?: Uint8Array; log?: string }>(done => {
      w.onerror = e => { e.preventDefault?.(); done({ type: 'broken', log: e.message || 'the compiler could not start' }) }
      w.onmessage = ({ data }) => {
        if (data.type === 'progress') { const mb = data.loaded / 1e6; onState(mb < COMPILER_MB - .3 ? `Loading the C++ compiler: ${mb.toFixed(0)} of ${COMPILER_MB} MB (first run only)` : 'Compiling') }
        else done(data)
      }
      w.postMessage({ base: new URL('cpp/', document.baseURI).href, source })
    })
    if (res.type === 'broken') { w.terminate(); worker = null; return { kind: 'unavailable', reason: res.log === 'compiler-missing' ? 'The C++ compiler is not available on this copy of the site.' : `The C++ compiler could not be loaded here (${res.log}).` } }
    if (res.type === 'error') {
      const errors = [...res.log!.matchAll(/^main\.cpp:(\d+):\d+: (?:fatal )?error: (.*)$/gm)].map(m => ({ line: +m[1] - offset, text: m[2] }))
      const n = code.split('\n').length
      return { kind: 'compile', raw: res.log!, errors: errors.length ? errors.map(e => ({ ...e, line: e.line >= 1 && e.line <= n ? e.line : undefined })) : [{ text: res.log!.split('\n').find(l => l.includes('error')) ?? 'The code does not compile.' }] }
    }
    onState('Running the tests')
    const runner = new Worker(new URL('./run.worker.ts', import.meta.url), { type: 'module' })
    return await new Promise<Verdict>(done => {
      const total = testCount(p)
      const t = setTimeout(() => { runner.terminate(); done({ kind: 'timeout', rows: [], total }) }, 6000)
      runner.onmessage = ({ data }) => { clearTimeout(t); runner.terminate(); done({ kind: 'tests', rows: readTests(data.out), total, crash: data.crash }) }
      runner.onerror = e => { clearTimeout(t); runner.terminate(); done({ kind: 'unavailable', reason: e.message || 'The program could not be started.' }) }
      runner.postMessage(res.wasm)
    })
  } finally { busy = false }
}

/** Method signatures with empty bodies, as LeetCode shows them. */
export function starter(plain: string): string {
  const lines = plain.split('\n'), at = lines.lastIndexOf('public:')
  const out = [lines[0], 'public:']
  for (const l of lines.slice(at + 1)) {
    if (/^    \S.*\{$/.test(l)) out.push(l, '        ', '    }')
    else if (/^    \S.*\{\}$/.test(l)) out.push(l)
  }
  return [...out, '};'].join('\n')
}

const structures: [RegExp, string][] = [[/priority_queue/, 'a heap (priority_queue)'], [/\bstack</, 'a stack'], [/(^|[^_])\bqueue</, 'a queue'], [/unordered_map</, 'a hash map'], [/\bmap</, 'a map'], [/unordered_set</, 'a hash set'], [/\bset</, 'a sorted set'], [/\bsort\(/, 'sorting'], [/lower_bound/, 'lower_bound'], [/vector<vector</, 'a 2D table']]
export function compareStructures(ref: string, mine: string) {
  const body = (s: string) => s.split('\n').filter(l => !/^    \S.*\{$/.test(l)).join('\n')
  const has = (s: string) => structures.filter(([r]) => r.test(body(s))).map(([, n]) => n)
  const a = has(ref), b = has(mine)
  return { missing: a.filter(x => !b.includes(x)), extra: b.filter(x => !a.includes(x)) }
}
