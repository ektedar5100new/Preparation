import { useMemo, useRef, useState } from 'react'
import { Check, Dot, Key, Lab, Lines, Nums, Pick, Plane, Run, SHAPE, Say, Slide, U, X, Y, calm, curve, n1, n2, path, pct, useLoop } from './kit'
import { DEGREES, bestLine, bowl, clamp, hills, lineStep, mse, people, rng, roc, study, tally, truth, walk, type Line, type Walker, type XY } from './math'

/* ---------- linear regression ---------- */
const houses = [[1.2, 2.1], [2, 2.4], [2.7, 3.9], [3.6, 3.7], [4.4, 5.3], [5.2, 4.8], [6.1, 6.6], [7, 6.3], [7.9, 8.1], [8.8, 7.9]].map(([x, y]) => ({ x, y })), first: Line = { m: -.35, b: 7.4 }
export function LineView() {
  const [ps, setPs] = useState(houses), [l, setL] = useState(first), [on, setOn] = useState(false), [sq, setSq] = useState(true), [errs, setErrs] = useState([mse(houses, first)]), held = useRef(-1)
  const now = mse(ps, l), best = mse(ps, bestLine(ps)), done = now - best < .002
  useLoop(on, () => { const n = lineStep(ps, l); setL(n); setErrs(e => [...e, mse(ps, n)].slice(-120)); return mse(ps, n) - best < .002 }, () => setOn(false), 12)
  const pick = (x: number, y: number, down: boolean) => {
    if (down) { const d = ps.map(p => Math.hypot(p.x - x, p.y - y)), k = d.indexOf(Math.min(...d)); held.current = d[k] < .55 ? k : -1; if (held.current < 0 && ps.length < 24) { held.current = ps.length; setPs([...ps, { x, y }]); return } }
    if (held.current >= 0) setPs(ps.map((p, i) => i === held.current ? { x, y } : p))
  }
  const hand = (n: Partial<Line>) => { setOn(false); setL({ ...l, ...n }); setErrs(e => [...e, mse(ps, { ...l, ...n })].slice(-120)) }
  return <Lab title="Guess the price of a house from its size" tag={done && 'This is the best line'} foot={<Run on={on} set={setOn} start="Let the machine find the line" done={done} again={() => { setL(first); setErrs([mse(ps, first)]); setOn(true) }} reset={() => { setOn(false); setPs(houses); setL(first); setErrs([mse(houses, first)]) }} />}>
    <div><Plane label="Houses as dots, and the line that guesses their price" x="Size of the house" y="Price" pick={pick}>
      <clipPath id="line-in"><rect x={X(0)} y={Y(10)} width={400} height={400} /></clipPath><g clipPath="url(#line-in)">
        {ps.map((p, i) => { const g = l.m * p.x + l.b, e = Math.abs(p.y - g) * U; return <g key={i}>{sq && <rect className="errSq" x={p.y > g === l.m >= 0 ? X(p.x) - e : X(p.x)} y={Y(Math.max(p.y, g))} width={e} height={e} />}<path className="errL" d={`M${X(p.x)} ${Y(p.y)}V${Y(g)}`} /></g> })}
        <path className="mainL s0" d={`M${X(0)} ${Y(l.b)}L${X(10)} ${Y(l.m * 10 + l.b)}`} /></g>
      {ps.map((p, i) => <g key={i} className="grab"><Dot x={p.x} y={p.y} c={1} s={1.15} /></g>)}</Plane><p className="small">Drag a dot to move it. Click an empty place to add a house.</p></div>
    <div><Nums items={[['Average mistake, squared', n2(now), `The best line has ${n2(best)}`], ['The line', `${n2(l.m)} × size ${l.b < 0 ? '−' : '+'} ${n2(Math.abs(l.b))}`]]} />
      <Slide label="Tilt of the line" min={-1.5} max={2} step={.05} value={+clamp(l.m, -1.5, 2).toFixed(2)} show={n2(l.m)} set={m => hand({ m })} /><Slide label="Height of the line" min={-3} max={10} step={.1} value={+clamp(l.b, -3, 10).toFixed(1)} show={n1(l.b)} set={b => hand({ b })} />
      <Check label="Show each mistake as a square" on={sq} set={setSq} />
      <Lines rows={[{ t: 'Mistake', v: errs, c: 0 }]} x="Step" mark={errs.length - 1} label="The mistake after every change" /></div></Lab>
}

/* ---------- gradient descent ---------- */
function OneWalker() {
  const [h, setH] = useState(0), [rate, setRate] = useState(.4), [way, setWay] = useState([.8]), [on, setOn] = useState(false), hill = hills[h], w = way.at(-1)!, slope = hill.d(w), out = w < -.5 || w > 10.5, flat = Math.abs(slope) < .02
  const next = () => { const v = w - rate * slope; setWay([...way, v]); return v < -.5 || v > 10.5 || Math.abs(hill.d(v)) < .02 || way.length > 60 }, reset = (s = .8) => { setOn(false); setWay([s]) }
  useLoop(on, next, () => setOn(false), 3)
  const low = h === 1 && flat && w < 5
  return <Lab title="A ball looks for the lowest place" tag={flat && !out && (low ? 'Stuck in the small valley' : 'Lowest place found')} foot={<Run on={on} set={setOn} start="Roll" done={flat || out} again={() => { setWay([way[0]]); setOn(true) }} reset={() => reset()}><button onClick={() => { setOn(false); next() }} disabled={out || flat}>One step</button></Run>}>
    <div><Plane label="The mistake for every value of one setting, as a hilly curve with a ball on it" x="One setting of the model" y="Mistake" axes={false} pick={x => reset(clamp(x, .1, 9.9))} at={{ x: w, y: 0 }}>
      <path className="fillA" d={`${curve(hill.f, 0, 10, 120)}L${X(10)} ${Y(0)}H${X(0)}Z`} /><path className="mainL sink" d={curve(hill.f, 0, 10, 120)} />
      {way.slice(0, -1).map((v, i) => <circle key={i} className="foot" cx={X(clamp(v, 0, 10))} cy={Y(clamp(hill.f(v), 0, 10))} r="4" />)}{way.length > 1 && <path className="walkL s0" d={path(way.map(v => [clamp(v, 0, 10), clamp(hill.f(clamp(v, 0, 10)), 0, 10)] as XY))} />}
      {!out && <><path className="mainL s1" d={curve(v => hill.f(w) + slope * (v - w), Math.max(0, w - 1.1), Math.min(10, w + 1.1), 20)} /><g className="ballM" style={{ transform: `translate(${X(w)}px, ${Y(hill.f(w)) - 12}px)` }}><circle r="12" /><path d="M-4-2v.1M4-2v.1M-4 4q4 4 8 0" /></g></>}</Plane><p className="small">Click anywhere on the picture to drop the ball there.</p></div>
    <div><Pick label="Shape of the ground" value={h} set={v => { setH(v); reset() }} items={hills.map((x, i) => [i, x.name] as const)} />
      <Slide label="Learning rate: how big each step is" min={.05} max={4.4} step={.05} value={rate} show={n2(rate)} set={v => { setRate(v); reset(way[0]) }} />
      <Nums items={[['Steps', way.length - 1], ['Slope under the ball', out ? '–' : n2(slope)], ['Mistake', out ? 'Too high' : n2(hill.f(w))]]} />
      <Say>{out ? 'The steps were too big. The ball jumped out of the valley. Make the learning rate smaller.' : low ? 'The slope is zero here, so the ball stops. But the valley on the right is deeper. Start from another place.' : flat ? 'The ground is flat here. The ball has nothing left to follow, so learning stops.' : `The orange line shows the slope. It goes ${slope < 0 ? 'down to the right, so the next step goes right' : 'down to the left, so the next step goes left'}: ${n2(rate)} × ${n2(Math.abs(slope))} = ${n2(rate * Math.abs(slope))}.`}</Say></div></Lab>
}
const walkers: [Walker, string, string][] = [['sgd', 'Plain', 'follows the slope'], ['momentum', 'Momentum', 'keeps its speed'], ['adam', 'Adam', 'own step size for each direction']]
function ThreeWalkers() {
  const [start, setStart] = useState<XY>([1, 8.6]), [rate, setRate] = useState(1.45), [t, setT] = useState(0), [on, setOn] = useState(!calm()), ways = useMemo(() => walkers.map(([k]) => walk(k, start, rate)), [start, rate]), end = 70
  useLoop(on, () => { setT(Math.min(end, t + 1)); return t + 1 >= end }, () => setOn(false), 14)
  return <Lab title="Three ways to walk down a long narrow valley" foot={<Run on={on} set={setOn} start="Walk" done={t >= end} again={() => { setT(0); setOn(true) }} reset={() => { setOn(false); setT(0); setStart([1, 8.6]) }} />}>
    <div><Plane label="A valley seen from above, with three walkers" axes={false} x="First setting" y="Second setting" pick={(x, y) => { setStart([x, y]); setT(0); setOn(true) }} at={{ x: start[0], y: start[1] }}>
      <clipPath id="bowl-in"><rect x={X(0)} y={Y(10)} width={400} height={400} rx="6" /></clipPath><g clipPath="url(#bowl-in)">{[14, 10, 7, 4.5, 2.6, 1.2, .35, .05].map(v => <ellipse key={v} className="ringM" cx={X(7.4)} cy={Y(5)} rx={Math.sqrt(v / .045) * U} ry={Math.sqrt(v / .62) * U} />)}
        {ways.map((w, i) => <path key={i} className={`walkL s${i}`} d={path(w.slice(0, t + 1))} />)}</g>{ways.map((w, i) => { const p = w[t]; return Math.abs(p[0] - 5) < 5 && Math.abs(p[1] - 5) < 5 && <Dot key={i} x={p[0]} y={p[1]} c={i} s={1.4} /> })}</Plane><p className="small">Rings join places with the same mistake. The middle ring is the lowest. Click to choose another start.</p></div>
    <div><Key items={walkers.map(([, n, s], i) => [i, `${n}: ${s}`])} /><Slide label="Learning rate" min={.1} max={1.7} step={.05} value={rate} show={n2(rate)} set={v => { setRate(v); setT(0); setOn(true) }} />
      <Lines rows={ways.map((w, i) => ({ t: walkers[i][1], v: w.slice(0, t + 1).map(p => Math.min(12, bowl.f(...p))), c: i }))} label="Mistake after every step" x="Step" top={9} mark={t} />
      <Say>{rate > 1.6 ? 'Plain steps are now too big for the steep walls, so they bounce higher and higher.' : 'Plain steps bounce between the steep walls and move slowly along the valley. Momentum and Adam calm the bouncing.'}</Say></div></Lab>
}
export function DownhillView() { const [m, set] = useState(0); return <><Pick label="Choose a picture" value={m} set={set} items={[[0, 'One ball, one setting'], [1, 'Race of three walkers']]} />{m ? <ThreeWalkers /> : <OneWalker />}</> }

/* ---------- bias and variance ---------- */
const boards: [string, string, XY, number][] = [['Low bias, low variance', 'Close to the middle, close together', [0, 0], 6], ['High bias, low variance', 'Close together, but in the wrong place', [26, -22], 6], ['Low bias, high variance', 'Around the middle, but spread out', [0, 0], 40], ['High bias, high variance', 'Wrong place and spread out', [24, -18], 32]]
function Board({ i, on }: { i: number; on: boolean }) {
  const [t, s, [x, y], r] = boards[i], darts = useMemo(() => { const q = rng(40 + i); return Array.from({ length: 9 }, (_, k): XY => { const a = k * 2.4 + q(), d = r * (.35 + .65 * q()); return [x + Math.cos(a) * d, y + Math.sin(a) * d] }) }, [i])
  return <li className={on ? 'on' : ''}><svg viewBox="-62 -62 124 124" aria-hidden="true">{[58, 43, 28, 13].map((R, k) => <circle key={R} r={R} className={`tgt t${k}`} />)}{darts.map(([a, b], k) => <path key={k} className="dart" d={SHAPE[0]} transform={`translate(${a} ${b}) scale(.8)`} />)}</svg><b>{t}</b><span>{s}</span></li>
}
export function BiasView() {
  const [deg, setDeg] = useState(1), [noise, setNoise] = useState(.8), [one, setOne] = useState(0), s = useMemo(() => study(noise), [noise]), r = s.runs[deg - 1], kind = r.bias > .4 ? 1 : r.spread > .9 ? 2 : 0, best = s.runs.reduce((b, x, i) => x.total < s.runs[b].total ? i : b, 0) + 1
  return <><ul className="boards">{boards.map((_, i) => <Board key={i} i={i} on={i === kind} />)}</ul>
    <Lab title="The same model, trained on 16 different samples" tag={kind === 1 ? 'Too simple: underfitting' : kind === 2 ? 'Too bendy: overfitting' : 'A good balance'} foot={<div className="controls"><button className="main" onClick={() => setOne((one + 1) % 40)}>Take a new sample</button><button onClick={() => setDeg(best)}>Go to the best setting</button></div>}>
      <div><Plane label="Many fitted curves, their average, and the true curve" x="Input" y="Answer"><g>{r.fits.slice(0, 16).map((f, i) => <path key={i} className="thinL s0" d={curve(f, .3, 9.7)} />)}</g>
        <path className="mainL dash sink" d={curve(truth, .3, 9.7)} /><path className="mainL s1" d={curve(r.fits[one], .3, 9.7)} />{s.data[one].map((p, i) => p.y > 0 && p.y < 10 && <Dot key={i} x={p.x} y={p.y} c={1} s={.95} />)}</Plane>
        <Key items={[['dash', 'The truth'], [1, 'One sample, and the curve it gives'], [0, 'Curves from other samples']]} /></div>
      <div><Slide label="How bendy the curve may be" min={1} max={DEGREES} value={deg} set={setDeg} show={deg === 1 ? '1, a straight line' : String(deg)} /><Slide label="Noise in the data" min={.2} max={1.4} step={.1} value={noise} set={setNoise} show={n1(noise)} />
        <Nums items={[['Bias', n2(r.bias), 'How far the average curve is from the truth'], ['Variance', n2(r.spread), 'How much the curves differ from each other']]} />
        <Lines rows={[{ t: 'Total mistake', v: s.runs.map(x => x.total), c: 'ink' }, { t: 'Bias', v: s.runs.map(x => x.bias), c: 0 }, { t: 'Variance', v: s.runs.map(x => x.spread), c: 1 }]} xs={s.runs.map((_, i) => i + 1)} top={5} mark={deg - 1} label="Where the mistake comes from" x="Bendiness" h={170} />
        <Say>{kind === 1 ? 'A stiff line misses the wave every time. All samples agree, but they agree on the wrong answer.' : kind === 2 ? 'The curve chases every single dot. Take a new sample and watch how much it changes.' : 'The curves stay close to the truth, and close to each other.'}</Say></div></Lab></>
}

/* ---------- false positives and false negatives ---------- */
const worlds = [
  { name: 'Disease test', yes: 'sick', no: 'healthy', said: 'Test says sick', not: 'Test says healthy', tp: 'Sick, and found', fp: 'Healthy, but told “you are sick”', fn: 'Sick, but sent home', tn: 'Healthy, and told so', worse: 'Here a missed sick person is usually worse, so doctors move the line to the left and accept more false alarms.' },
  { name: 'Spam filter', yes: 'spam', no: 'good mail', said: 'Goes to spam', not: 'Goes to the inbox', tp: 'Spam, and caught', fp: 'Good mail lost in the spam folder', fn: 'Spam that reaches the inbox', tn: 'Good mail in the inbox', worse: 'Here a false alarm is usually worse, because a job offer could be lost. So the line moves to the right.' },
  { name: 'Card fraud', yes: 'fraud', no: 'honest payment', said: 'Payment is blocked', not: 'Payment goes through', tp: 'Thief is stopped', fp: 'Honest buyer is blocked', fn: 'Thief gets the money', tn: 'Honest buyer pays', worse: 'Both cost money. Banks often block only the clearest cases, and ask by SMS in the middle.' },
]
export function ErrorsView() {
  const [w, setW] = useState(0), [cut, setCut] = useState(50), [rare, setRare] = useState(false), cs = useMemo(() => rare ? people(6, 114) : people(60, 60), [rare]), t = tally(cs, cut), curveR = useMemo(() => roc(cs), [cs]), k = worlds[w], svg = useRef<SVGSVGElement>(null)
  const spots = useMemo(() => { const up: Record<string, number> = {}; return cs.map(c => { const b = c.s / 2.5, key = `${c.yes}${b}`, n = up[key] = (up[key] ?? 0) + 1; return { x: 20 + b * 2.5 * 6, y: c.yes ? 132 - n * 13 : 148 + n * 13 } }) }, [cs])
  const drag = (e: React.PointerEvent) => { if (e.buttons) setCut(clamp(Math.round((new DOMPoint(e.clientX, 0).matrixTransform(svg.current!.getScreenCTM()!.inverse()).x - 20) / 6), 0, 100)) }
  const cells = [['tp', 0, 'True positive', k.tp, t.tp], ['fn', 3, 'False negative', k.fn, t.fn], ['fp', 1, 'False positive', k.fp, t.fp], ['tn', 2, 'True negative', k.tn, t.tn]] as const
  return <><Pick label="Choose a story" value={w} set={setW} items={worlds.map((x, i) => [i, x.name] as const)} />
    <Lab wide title={`Every mark is one case. Its place shows how suspicious the machine finds it.`} tag={`${t.fp + t.fn} mistakes`}>
      <div><svg ref={svg} viewBox="0 0 640 300" className="scoreM" role="img" aria-label={`${cs.length} cases on a line from 0 to 100. The cut is at ${cut}.`} onPointerDown={drag} onPointerMove={drag}>
        <rect className="flagZone" x={20 + cut * 6} y="8" width={600 - cut * 6} height="262" /><path className="baseM" d="M20 140H620" />
        {cs.map((c, i) => { const up = c.s >= cut, kd = c.yes ? up ? 0 : 3 : up ? 1 : 2; return <path key={i} className={`dotK k${kd}`} d={SHAPE[kd]} transform={`translate(${spots[i].x} ${spots[i].y})`} /> })}
        <text className="axM l" x="22" y="20">Above the line: really {k.yes}</text><text className="axM l" x="22" y="262">Below the line: really {k.no}</text>
        <g className="cutM" transform={`translate(${20 + cut * 6} 0)`}><path d="M0 8V270" /><circle cy="140" r="11" /><path d="M-4 135v10M4 135v10" /></g>
        <text className="axM" x={clamp(20 + cut * 6 + 74, 80, 560)} y="289">{k.said} →</text><text className="axM" x={clamp(20 + cut * 6 - 80, 80, 560) - (cut > 97 ? 60 : 0)} y="289" opacity={cut < 24 ? 0 : 1}>← {k.not}</text></svg>
        <Slide label="Where to draw the line" min={0} max={100} value={cut} set={setCut} /></div>
      <div className="errRow"><div className="matrixM" role="table" aria-label="The four kinds of answers">{cells.map(([id, c, tech, say, n]) => <div key={id} className={`k${c} ${c === 1 || c === 3 ? 'bad' : ''}`} role="cell"><b>{n}</b><strong><svg viewBox="-8 -8 16 16" aria-hidden="true"><path className={`dotK k${c}`} d={SHAPE[c]} /></svg>{tech}</strong><span>{say}</span></div>)}</div>
        <div><Nums items={[['Precision', pct(t.precision), `Of ${t.tp + t.fp} flagged, ${t.tp} really are`], ['Recall', pct(t.recall), `Of ${t.tp + t.fn} real ones, ${t.tp} were found`], ['Accuracy', pct(t.accuracy), `${t.tp + t.tn} of ${cs.length} answers are right`], ['F1 score', pct(t.f1), 'Precision and recall in one number']]} /></div>
        <figure className="rocM"><figcaption>ROC curve: every place of the line at once</figcaption><svg viewBox="0 0 250 236" role="img" aria-label={`ROC curve with area ${n2(curveR.area)}`}><rect className="paper" x="36" y="8" width="200" height="190" /><path className="lineK dash" d="M36 198L236 8" /><path className="trail s0" d={'M' + curveR.pts.map(([a, b]) => `${36 + a * 200} ${198 - b * 190}`).join('L')} /><circle className="spotM s1" cx={36 + t.fpr * 200} cy={198 - t.recall * 190} r="6" /><text className="axM" x="136" y="222">False alarms</text><text className="axM" transform="translate(20 103) rotate(-90)">Found</text><text className="axM" x="176" y="150">Area {n2(curveR.area)}</text></svg></figure></div>
      <Check label={`Make ${k.yes} rare: only 6 of 120`} on={rare} set={setRare} /><Say>{rare ? `Now look at accuracy: with the line at 100 the machine finds nobody, and is still ${pct(114 / 120)} right. That is why accuracy alone can fool you.` : k.worse}</Say></Lab></>
}
