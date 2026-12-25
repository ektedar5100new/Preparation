import type { Problem } from '../data'
import { parseCode } from '../data'
import { compareStructures, type Verdict } from '../lib/cpp'

/** Shows only what the compiler and the tests really said, then hints that are clearly marked as hints. */
export function Results({ v, q, code }: { v: Verdict; q: Problem; code: string }) {
  const ref = parseCode(q.code).plain, diff = compareStructures(ref, code)
  const passed = v.kind === 'tests' ? v.rows.filter(r => r.ok).length : 0
  const good = v.kind === 'tests' && passed === v.total && !v.crash
  const head = v.kind === 'unavailable' ? 'Your code was not run' : v.kind === 'compile' ? 'It does not compile yet' : v.kind === 'timeout' ? 'It ran too long' : good ? `All ${v.total} tests passed` : `${passed} of ${v.total} tests passed`
  return <div className={`results ${good ? 'good' : v.kind === 'unavailable' ? 'idle' : 'bad'}`} role="status">
    <h3>{head}</h3>
    {v.kind === 'unavailable' && <p>{v.reason} Nothing was checked, so this is not a verdict on your code. Copy the full test program and run it in any C++17 compiler.</p>}
    {v.kind === 'timeout' && <p>The program was stopped after 6 seconds. Look for a loop whose condition never becomes false, or a pointer that does not move.</p>}
    {v.kind === 'compile' && <ul>{v.errors.slice(0, 6).map((e, i) => <li key={i}>{e.line ? <b>Line {e.line}: </b> : null}{e.text}</li>)}</ul>}
    {v.kind === 'tests' && <><ul className="tests">{v.rows.map((r, i) => <li key={i} className={r.ok ? 'ok' : 'no'}><b>{r.ok ? 'Pass' : 'Fail'}</b><span>{r.name}</span>{!r.ok && <code>expected {r.want}, got {r.got}</code>}</li>)}</ul>
      {v.crash && <p>The program crashed{v.rows.length < v.total ? ` during test ${v.rows.length + 1}` : ''}. This is usually an index outside the array or a null pointer.</p>}</>}
    {!good && v.kind !== 'unavailable' && <div className="hints"><h4>Where to look</h4><ul>
      {v.kind === 'tests' && !!passed && <li>Some tests pass, so the main idea may be right. Check the condition behind the failing case.</li>}
      <li>Edge case: {q.trap}</li>
      {diff.missing.length > 0 && <li>The reference solution uses {diff.missing.join(' and ')}. Your code does not. Another approach can also be right.</li>}
    </ul></div>}
    {good && <p>{diff.missing.length ? `You solved it without ${diff.missing.join(' and ')}, which the reference uses. The tests are small, so also check your time complexity against ${q.time}.` : `The target complexity is ${q.time} time and ${q.space} space.`}</p>}
  </div>
}
