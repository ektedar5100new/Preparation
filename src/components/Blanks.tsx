import { useMemo, useState } from 'react'
import { parseCode, type Problem } from '../data'
import { runCpp, type Verdict } from '../lib/cpp'
import { Hl } from './Code'
import { Results } from './Results'

const squash = (s: string) => s.replace(/\s+/g, '').replace(/;$/, '')

/** Level 2: the real solution with its key expressions hidden. */
export function Blanks({ q, onDone }: { q: Problem; onDone?: (ok: boolean) => void }) {
  const c = useMemo(() => parseCode(q.code), [q])
  const [half, setHalf] = useState(false), [val, setVal] = useState<Record<number, string>>({}), [state, setState] = useState<'' | 'checked' | 'shown'>('')
  const [v, setV] = useState<Verdict | null>(null), [busy, setBusy] = useState('')
  const open = (i: number) => !half || i % 2 === 0, ids = c.blanks.map((_, i) => i).filter(open)
  const ok = (i: number) => squash(val[i] ?? '') === squash(c.blanks[i]), right = ids.filter(ok).length
  const filled = c.masked.replace(/«(\d+)»/g, (_, i) => open(+i) ? val[+i] || '' : c.blanks[+i])
  const run = async () => { setV(null); setBusy('Starting'); setV(await runCpp(q, filled, setBusy)); setBusy('') }
  return <div>
    <div className="toolbar"><label className="check"><input type="checkbox" checked={half} onChange={e => { setHalf(e.target.checked); setState('') }} />Fewer blanks</label><span>{ids.length} blanks</span></div>
    <div className="code"><div className="lines blanks">{c.masked.split('\n').map((l, n) => <div className="ln" key={n}><i>{n + 1}</i><code>{l.split(/(«\d+»)/).map((s, k) => {
      const m = s.match(/^«(\d+)»$/); if (!m) return <Hl key={k} line={s} />
      const i = +m[1]; if (!open(i)) return <Hl key={k} line={c.blanks[i]} />
      if (state === 'shown') return <mark key={k} className={ok(i) ? 'ok' : ''}>{c.blanks[i]}</mark>
      return <input key={k} id={`blank-${q.id}-${i}`} aria-label={`Blank ${ids.indexOf(i) + 1}, line ${n + 1}`} autoComplete="off" autoCapitalize="off" spellCheck={false} style={{ width: `${Math.max(5, c.blanks[i].length + 2)}ch` }}
        className={state ? ok(i) ? 'ok' : 'no' : ''} value={val[i] ?? ''} onChange={e => { setVal({ ...val, [i]: e.target.value }); setState('') }} onKeyDown={e => { if (e.key === 'Enter') { const all = [...document.querySelectorAll<HTMLInputElement>('.blanks input')]; all[all.indexOf(e.currentTarget) + 1]?.focus() } }} />
    })}{'\n'}</code></div>)}</div></div>
    <div className="toolbar"><button className="fill" onClick={() => { setState('checked'); onDone?.(right === ids.length) }}>Check my blanks</button>
      <button onClick={run} disabled={!!busy || ids.some(i => !val[i]?.trim())} title="Fill every blank first">{busy || 'Compile and run it'}</button>
      <button onClick={() => { setState(state === 'shown' ? '' : 'shown'); onDone?.(false) }}>{state === 'shown' ? 'Hide answers' : 'Show answers'}</button>
      <button onClick={() => { setVal({}); setState(''); setV(null) }}>Clear</button></div>
    {state === 'checked' && <p role="status" className="soft">{right === ids.length ? 'Every blank matches the solution.' : `${right} of ${ids.length} match the solution. Orange ones are written differently. They can still be right, so fill every blank and run the code to find out.`}</p>}
    {v && <Results v={v} q={q} code={filled} />}
  </div>
}
