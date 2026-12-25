import { useEffect, useMemo, useState } from 'react'
import { parseCode, problems, type Problem } from '../data'
import { program } from '../data/harness'
import { Blanks } from '../components/Blanks'
import { CodeView, CopyButton, Editor } from '../components/Code'
import { Results } from '../components/Results'
import { Pick, Toon } from '../components/bits'
import { runCpp, starter, type Verdict } from '../lib/cpp'
import { readLocal, writeLocal } from '../lib/store'
import { go, tone } from '../lib/ui'

function Write({ q }: { q: Problem }) {
  const ref = useMemo(() => parseCode(q.code).plain, [q]), key = `dsa-draft-${q.id}`
  const [code, setCode] = useState(() => readLocal(key, '') || starter(ref)), [v, setV] = useState<Verdict | null>(null), [busy, setBusy] = useState(''), [peek, setPeek] = useState(false), [ran, setRan] = useState('')
  useEffect(() => { const t = setTimeout(() => writeLocal(key, code), 300); return () => clearTimeout(t) }, [code, key])
  const run = async () => { setV(null); setBusy('Starting'); setRan(code); setV(await runCpp(q, code, setBusy)); setBusy('') }
  return <div><p className="lead">{q.ask}</p><p className="small">Example: {q.ex[0]}. Answer: {q.ex[1]}. ListNode, TreeNode and the usual headers are already included{q.pre ? ', and so is guess()' : ''}.</p>
    <Editor value={code} onChange={setCode} label={`Your C++ solution for ${q.name}`} errors={v?.kind === 'compile' && ran === code ? v.errors.flatMap(e => e.line ?? []) : []} />
    <div className="toolbar"><button className="fill" onClick={run} disabled={!!busy}>{busy || 'Compile and run the tests'}</button><button onClick={() => { setCode(starter(ref)); setV(null) }}>Start over</button><button onClick={() => setPeek(!peek)}>{peek ? 'Hide the solution' : 'Compare with the solution'}</button><CopyButton label="Copy full test program" text={program(q, code).source} /></div>
    {v && <Results v={v} q={q} code={ran} />}
    {peek && <CodeView q={q} />}</div>
}

const levels = ['Read the complete solution', 'Fill in the blanks', 'Write the complete code']
export default function Trainer({ q }: { q: Problem }) {
  const [lv, setLv] = useState(() => readLocal('dsa-level', 1)), pick = (n: number) => { setLv(n); writeLocal('dsa-level', n) }
  return <div className="wrap page"><div className="titleRow"><h1>Code trainer</h1><Pick id="trainer-pick" label="Question" value={q.id} onChange={id => go(`trainer-${problems[id - 1].slug}`)} /></div>
    <div className={`testHead c-${tone(q)}`}><Toon id={q.id} /><div><h2>{q.name}</h2><p>{lv === 3 ? 'The phrase is hidden at this level.' : q.phrase}</p></div></div>
    <div className="levels" role="tablist">{levels.map((l, i) => <button key={l} role="tab" aria-selected={lv === i + 1} onClick={() => pick(i + 1)}><b>Level {i + 1}</b>{l}</button>)}</div>
    {lv === 1 ? <><CodeView q={q} /><div className="toolbar"><button className="fill" onClick={() => pick(2)}>I have read it. Hide the key parts</button></div></> : lv === 2 ? <Blanks key={q.id} q={q} /> : <Write key={q.id} q={q} />}
    <nav className="pn" aria-label="Neighbouring questions"><a href={`#trainer-${problems[(q.id + 73) % 75].slug}`}><span>Previous</span><b>{problems[(q.id + 73) % 75].name}</b></a><a href={`#trainer-${problems[q.id % 75].slug}`}><span>Next</span><b>{problems[q.id % 75].name}</b></a></nav></div>
}
