import { useEffect, useRef, useState } from 'react'
import { type Problem } from '../data'
import { CodeView } from '../components/Code'
import { Diff, RateBar, Tags, Toon } from '../components/bits'
import { tone } from '../lib/ui'
import { useRandom } from './Test'

/** Records with the microphone only after a click. The audio stays in this tab and is never uploaded. */
function Recorder({ q }: { q: Problem }) {
  const [st, set] = useState<'idle' | 'asking' | 'on' | 'done' | 'no'>('idle'), [url, setUrl] = useState(''), [sec, setSec] = useState(0), rec = useRef<MediaRecorder | null>(null), can = !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'
  const stop = () => { if (rec.current?.state === 'recording') rec.current.stop() }
  const drop = () => { setUrl(''); setSec(0); set('idle') }
  useEffect(() => { drop(); return stop }, [q.id])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  useEffect(() => { if (st !== 'on') return; const t = setInterval(() => setSec(s => { if (s >= 119) stop(); return s + 1 }), 1000); return () => clearInterval(t) }, [st])
  const start = async () => {
    set('asking')
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true }), r = new MediaRecorder(media), parts: Blob[] = []
      r.ondataavailable = e => parts.push(e.data)
      r.onstop = () => { media.getTracks().forEach(t => t.stop()); setUrl(URL.createObjectURL(new Blob(parts, { type: r.mimeType }))); set('done') }
      rec.current = r; setSec(0); r.start(); set('on')
    } catch { set('no') }
  }
  if (!can) return <p className="small">Voice recording is not available in this browser. Say your answer out loud instead.</p>
  return <div className="recorder"><h3>Record yourself</h3>
    {st === 'on' ? <><button className="forg" onClick={stop}>Stop recording</button><span className="live">Recording, {sec} s</span></> : st === 'done' ? <><audio controls src={url} /><button onClick={drop}>Delete recording</button></> : <button onClick={start} disabled={st === 'asking'}>{st === 'asking' ? 'Waiting for your permission' : 'Start recording'}</button>}
    <p className="small">{st === 'no' ? 'The microphone is blocked or unavailable here. You can still say your answer out loud.' : 'Your browser asks for permission first. The recording stays in this tab and is gone when you leave.'}</p></div>
}

export default function Interview() {
  const rnd = useRandom(), [q, setQ] = useState(() => rnd()), [left, setLeft] = useState(30), [run, setRun] = useState(false), [show, setShow] = useState(false)
  useEffect(() => { if (!run) return; if (left <= 0) { setRun(false); return } const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t) }, [run, left])
  const next = () => { setQ(rnd(q.id)); setLeft(30); setRun(false); setShow(false); scrollTo(0, 0) }
  const L = 2 * Math.PI * 54
  return <div className="wrap page"><div className="titleRow"><h1>Interview in 30 seconds</h1><button onClick={next}>Another question</button></div>
    <div className={`iv c-${tone(q)}`}><Toon id={q.id} /><div><Diff q={q} /><h2>{q.name}</h2><p>{q.ask}</p></div>
      <div className="clock"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" /><circle cx="60" cy="60" r="54" className="v" strokeDasharray={`${L * left / 30} ${L}`} transform="rotate(-90 60 60)" /></svg><b role="timer">{left}</b><button onClick={() => { if (left <= 0) setLeft(30); setRun(!run) }}>{run ? 'Pause' : left === 30 ? 'Start timer' : left <= 0 ? 'Again' : 'Continue'}</button></div></div>
    <div className="ivGrid"><div><h3>Explain out loud</h3><ol className="plainSteps"><li>The pattern</li><li>Your approach</li><li>The structure of the C++ solution</li><li>Time and space complexity</li></ol>{left <= 0 && <p><b>Time is up.</b> Now compare.</p>}</div><Recorder q={q} /></div>
    <div className="toolbar"><button className="fill" onClick={() => setShow(!show)}>{show ? 'Hide the answer' : 'Reveal the ideal answer'}</button></div>
    {show && <><div className="row"><Tags q={q} /><span><b>{q.time}</b> time, <b>{q.space}</b> space</span></div><section className="say"><blockquote>{q.say}</blockquote></section><CodeView q={q} /><RateBar q={q} key={q.id} /></>}</div>
}
