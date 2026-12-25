import { useEffect, useMemo, useRef, useState } from 'react'
import { parseCode, type Problem } from '../data'
import { tokens } from '../lib/ui'

export const Hl = ({ line }: { line: string }) => <>{tokens(line).map(([c, t], i) => c ? <span key={i} className={c}>{t}</span> : t)}</>

export function CopyButton({ text, label = 'Copy code' }: { text: string; label?: string }) {
  const [ok, set] = useState('')
  return <button onClick={async () => { try { await navigator.clipboard.writeText(text); set('Copied') } catch { set('Copy blocked. Select the code instead.') } setTimeout(() => set(''), 1800) }}>{ok || label}</button>
}

/** The full solution with notes. `active` lights up the lines the animation is on. */
export function CodeView({ q, active = '', start = true, compact = false }: { q: Problem; active?: string; start?: boolean; compact?: boolean }) {
  const c = useMemo(() => parseCode(q.code), [q])
  const [open, setOpen] = useState(start), [notes, setNotes] = useState(!compact), [tall, setTall] = useState(false), [pick, setPick] = useState<number | null>(null)
  useEffect(() => { setOpen(start); setPick(null) }, [q.id, start])
  const box = useRef<HTMLDivElement>(null), long = c.lines.length > 26
  useEffect(() => { // keep the active line visible without moving the page
    const el = box.current?.querySelector<HTMLElement>('.on'), b = box.current
    if (el && b && b.scrollHeight > b.clientHeight + 4) b.scrollTo({ top: el.offsetTop - b.clientHeight / 2, behavior: 'smooth' })
  }, [active])
  return <div className="code">
    <div className="bar2"><span>C++17</span>
      <button onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Hide code' : 'Show code'}</button>
      {open && <><button onClick={() => setNotes(!notes)}>{notes ? 'Hide explanation' : 'Show explanation'}</button>{long && <button onClick={() => setTall(!tall)}>{tall ? 'Shrink' : 'Expand'}</button>}</>}
      <CopyButton text={c.plain} /></div>
    {open && <div className={`lines ${long && !tall ? 'cut' : ''} ${notes ? 'noted' : ''}`} ref={box} tabIndex={0} aria-label={`C++ solution for ${q.name}`}>
      {q.pre && <div className="ln pre"><i /><code><span className="cm">// guess() is provided by LeetCode</span></code></div>}
      {c.lines.map((l, i) => <div key={i} className={`ln ${(l.label && active.includes(l.label)) || pick === i ? 'on' : ''}`} onClick={() => l.note && setPick(pick === i ? null : i)}>
        <i>{i + 1}</i><code><Hl line={l.text} />{'\n'}</code>{notes && l.note && <em>{l.note}</em>}</div>)}
    </div>}
  </div>
}

/** A textarea with highlighted code behind it. */
export function Editor({ value, onChange, errors = [], label }: { value: string; onChange: (s: string) => void; errors?: number[]; label: string }) {
  const ta = useRef<HTMLTextAreaElement>(null), lines = value.split('\n')
  const key = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const t = e.currentTarget, a = t.selectionStart, b = t.selectionEnd
    const put = (s: string, move = s.length) => { e.preventDefault(); if (!document.execCommand('insertText', false, s)) { onChange(value.slice(0, a) + s + value.slice(b)) } requestAnimationFrame(() => ta.current?.setSelectionRange(a + move, a + move)) }
    if (e.key === 'Tab' && !e.shiftKey) put('    ')
    else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      const line = value.slice(value.lastIndexOf('\n', a - 1) + 1, a), pad = line.match(/^ */)![0] + (/\{\s*$/.test(line) ? '    ' : '')
      put('\n' + pad)
    } else if (e.key === 'Escape') t.blur()
  }
  return <div className="editor"><div className="gut" aria-hidden="true">{lines.map((_, i) => <i key={i} className={errors.includes(i + 1) ? 'bad' : ''}>{i + 1}</i>)}</div>
    <div className="pane"><pre aria-hidden="true">{lines.map((l, i) => <div key={i} className={errors.includes(i + 1) ? 'bad' : ''}><Hl line={l} />{'\n'}</div>)}</pre>
      <textarea id="code-editor" ref={ta} value={value} onChange={e => onChange(e.target.value)} onKeyDown={key} aria-label={label} spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off" rows={lines.length} /></div></div>
}
