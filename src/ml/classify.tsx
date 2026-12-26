import { useMemo, useState } from 'react'
import { usePlayback } from '../components/Stage'
import { Areas, Bars, Check, Dot, Key, Lab, Lines, Nums, Pick, Plane, Player, Run, Say, Slide, U, X, Y, curve, hues, n1, n2, path, pct, print, useDark, useLoop } from './kit'
import { boost, fall, flat, forest, grow, knn, leafOf, logLoss, logitStep, mean, round, rng, gauss, sets, sigmoid, svm, truth, type Knot, type Logit, type Metric, type XY } from './math'

/** The new, unknown example. */
export const New = ({ x, y, r = 11 }: { x: number; y: number; r?: number }) => <g className="ballM grab" style={{ transform: `translate(${X(x)}px, ${Y(y)}px)`, transition: 'none' }}><circle r={r} /><path d="M-4-2v.1M4-2v.1M-3.500 4h7" /></g>
const line = (a: XY, b: XY) => `M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}`
const Inside = ({ id }: { id: string }) => <clipPath id={id}><rect x={X(0)} y={Y(10)} width={10 * U} height={10 * U} rx="6" /></clipPath>

/* ---------- nearest neighbours ---------- */
const fruit = ['Plum', 'Orange', 'Lime']
export function KnnView() {
  const ps = useMemo(() => sets.fruit(), []), [q, setQ] = useState({ x: 5.1, y: 4.8 }), [k, setK] = useState(5), [m, setM] = useState<Metric>('straight'), [map, setMap] = useState(true), r = knn(ps, q, k, m), R = r.near.at(-1)!.d, tie = r.votes.filter(v => v === Math.max(...r.votes)).length > 1
  return <Lab title="Which fruit is the new one?" tag={`${fruit[r.c]}, with ${r.votes[r.c]} of ${k} votes`}>
    <div><Plane label={`Three kinds of fruit. The new one is next to ${fruit[r.c]}.`} x="Size" y="Sweetness" pick={(x, y) => setQ({ x, y })} at={q}><Inside id="knn-in" />
      {map && <Areas at={(x, y) => knn(ps, { x, y }, k, m).c} n={44} dep={[k, m]} />}
      <g clipPath="url(#knn-in)">{m === 'straight' ? <circle className="reach" cx={X(q.x)} cy={Y(q.y)} r={R * U + 7} /> : <path className="reach" d={`M${X(q.x - R)} ${Y(q.y)}L${X(q.x)} ${Y(q.y + R)}L${X(q.x + R)} ${Y(q.y)}L${X(q.x)} ${Y(q.y - R)}Z`} />}</g>
      {r.near.map(n => <path key={n.i} className={`voteL s${n.p.c}`} d={m === 'straight' ? line([q.x, q.y], [n.p.x, n.p.y]) : `M${X(q.x)} ${Y(q.y)}H${X(n.p.x)}V${Y(n.p.y)}`} />)}
      {ps.map((p, i) => <Dot key={i} x={p.x} y={p.y} c={p.c} s={r.near.some(n => n.i === i) ? 1.35 : 1} cls={r.near.some(n => n.i === i) ? 'ringed' : ''} />)}<New {...q} /></Plane><p className="small">Drag the yellow fruit, or click anywhere. The arrow keys work too.</p></div>
    <div><Key items={fruit.map((f, i) => [i, f])} /><Slide label="K: how many neighbours may vote" min={1} max={25} value={k} set={setK} />
      <Bars label="The votes" items={fruit.map((f, i) => ({ t: f, v: r.votes[i] / k, show: String(r.votes[i]), c: i, on: i === r.c }))} />
      <Pick label="How to measure the distance" value={m} set={setM} items={[['straight', 'Straight line'], ['blocks', 'City blocks']]} /><Check label="Colour every place by its answer" on={map} set={setMap} />
      <Say>{tie ? 'It is a tie, so the group with the closest neighbour wins. An odd K makes ties less likely.' : k === 1 ? 'With K = 1 a single odd fruit can decide. The borders are ragged.' : k > 17 ? 'With a large K the borders get smooth, but small groups are easily outvoted.' : `The ${k} closest fruits vote. The furthest of them is ${n1(R)} steps away.`}</Say></div></Lab>
}

/* ---------- logistic regression ---------- */
const students = [...[.6, 1.2, 1.7, 2.3, 2.9, 3.6, 4.4, 5.3].map(x => ({ x, c: 0 })), ...[3.9, 4.9, 5.6, 6.2, 6.9, 7.6, 8.3, 9.1].map(x => ({ x, c: 1 }))], start: Logit = { w: -.25, b: -.3 }, up = (p: number) => .7 + p * 8.6
export function LogitView() {
  const [l, setL] = useState(start), [on, setOn] = useState(false), [loss, setLoss] = useState([logLoss(students, start)]), [h, setH] = useState(5), p = (x: number) => sigmoid(l.w * (x - 5) + l.b), done = loss.length > 160, edge = 5 - l.b / l.w
  useLoop(on, () => { let n = l; for (let i = 0; i < 3; i++) n = logitStep(students, n); setL(n); setLoss(v => [...v, logLoss(students, n)]); return loss.length >= 160 }, () => setOn(false), 24)
  const reset = () => { setOn(false); setL(start); setLoss([logLoss(students, start)]) }
  return <Lab title="Will the student pass the exam?" tag={done && 'Trained'} foot={<Run on={on} set={setOn} start="Train" done={done} again={() => { reset(); setTimeout(() => setOn(true)) }} reset={reset} />}>
    <div><Plane label={`An S-shaped curve. After ${n1(h)} hours the chance to pass is ${pct(p(h))}.`} x="Hours of study" axes={false} pick={x => setH(x)} at={{ x: h, y: 0 }}>
      <g className="gridM">{[0, .5, 1].map(v => <path key={v} d={`M${X(0)} ${Y(up(v))}H${X(10)}`} />)}</g>{[0, .5, 1].map(v => <text key={v} className="pctM" x={X(0) + 6} y={Y(up(v)) - 9}>{pct(v)}</text>)}
      {edge > 0 && edge < 10 && l.w > 0 && <><rect className="passM" x={X(edge)} y={Y(10)} width={X(10) - X(edge)} height={10 * U} /><path className="mainL dash sink thin2" d={`M${X(edge)} ${Y(0)}V${Y(10)}`} /></>}
      {students.map((s, i) => <path key={i} className="errL soft2" d={`M${X(s.x)} ${Y(up(s.c))}V${Y(up(p(s.x)))}`} />)}
      <path className="mainL s0" d={curve(x => up(p(x)))} />{students.map((s, i) => <Dot key={i} x={s.x} y={up(s.c)} c={s.c ? 1 : 2} s={1.25} />)}
      <path className="hairM" d={`M${X(h)} ${Y(0)}V${Y(10)}`} /><circle className="spotM s0" cx={X(h)} cy={Y(up(p(h)))} r="8" /></Plane><p className="small">Drag on the picture to ask about another number of hours.</p></div>
    <div><Key items={[[1, 'Passed'], [2, 'Failed']]} /><Nums items={[[`After ${n1(h)} hours`, pct(p(h)), p(h) > .5 ? 'The answer is: pass' : 'The answer is: fail'], ['The border', edge > 0 && edge < 10 && l.w > 0 ? `${n1(edge)} hours` : 'None yet', 'Here the chance is 50%']]} />
      <Slide label="Hours of study" min={0} max={10} step={.1} value={+h.toFixed(1)} show={n1(h)} set={setH} />
      <Lines rows={[{ t: 'Loss', v: loss, c: 0 }]} label="Penalty for being sure and wrong" x="Step" mark={loss.length - 1} top={1.4} />
      <Say>First a straight sum: {n2(l.w)} × (hours − 5) {l.b < 0 ? '−' : '+'} {n2(Math.abs(l.b))} = <b>{n2(l.w * (h - 5) + l.b)}</b>. Then the S-curve turns it into <b>{pct(p(h))}</b>.</Say></div></Lab>
}

/* ---------- support vector machine ---------- */
const villages = { easy: () => sets.two(5, 2.5, .95), mixed: () => sets.two(6, 1.6, 1.4) }
function Road({ kind }: { kind: 'easy' | 'mixed' }) {
  const ps = useMemo(() => villages[kind](), [kind]), [e, setE] = useState(1), C = 10 ** e * .1, s = useMemo(() => svm(ps, C, flat), [ps, C])
  const at = (c: number, x: number): XY => [x, 5 + (c - s.b - s.w[0] * (x - 5)) / s.w[1]], edge = (c: number) => line(at(c, -4), at(c, 14)), wrong = ps.filter(p => (s.at(p) > 0) !== !!p.c).length
  return <Lab title="Two villages, and the widest road between them" tag={`${s.held.length} houses hold the road`}>
    <Plane label={`Two groups with a road between them, ${n1(s.margin)} wide`}><Inside id="svm-in" /><g clipPath="url(#svm-in)"><path className="roadM" d={`${path([at(1, -4), at(1, 14)])}L${path([at(-1, 14), at(-1, -4)]).slice(1)}Z`} /><path className="mainL s1 thin2" d={edge(1)} /><path className="mainL s0 thin2" d={edge(-1)} /><path className="mainL dash sink" d={edge(0)} /></g>
      {ps.map((p, i) => <Dot key={i} x={p.x} y={p.y} c={p.c} s={s.held.includes(i) ? 1.5 : 1.05} cls={s.held.includes(i) ? 'ringed' : ''} />)}</Plane>
    <div><Key items={[[0, 'First village'], [1, 'Second village'], ['dash', 'Middle of the road']]} /><Slide label="Strictness (C)" min={-1} max={3} step={.25} value={e} set={setE} show={e < 0 ? 'relaxed' : e < 1.5 ? 'medium' : 'strict'} />
      <Nums items={[['Width of the road', n1(s.margin)], ['Support vectors', s.held.length, 'Houses with a ring'], ['On the wrong side', wrong]]} />
      <Say>{kind === 'easy' ? 'Only the ringed houses touch the road. All others could move away and nothing would change.' : e < 0 ? 'Relaxed: a wide road, and some houses may stand on it.' : 'Strict: every house on the road costs a lot, so the road gets narrow.'}</Say></div></Lab>
}
function Lift() {
  const ps = useMemo(() => sets.ring(7, 60), []), [t, setT] = useState(0), [on, setOn] = useState(false), a = t * 1.32, z = (p: { x: number; y: number }) => ((p.x - 5) ** 2 + (p.y - 5) ** 2) * .34, see = (x: number, y: number, h: number): XY => [5 + (x - 5) * (1 - t * .08), 5 + (y - 5) * Math.cos(a) + (h - 3) * Math.sin(a)]
  const s = useMemo(() => svm(ps, 5, round), [ps]), cut = 2.05, sheet = [[-.2, -.2], [10.2, -.2], [10.2, 10.2], [-.2, 10.2]].map(([x, y]) => see(x, y, cut))
  useLoop(on, () => { const v = Math.min(1, t + .02); setT(v); return v >= 1 }, () => setOn(false), 40)
  const sorted = ps.map((p, i) => ({ p, i })).sort((u, v) => z(u.p) - z(v.p)), low = sorted.filter(o => z(o.p) < cut), high = sorted.filter(o => z(o.p) >= cut), dot = ({ p, i }: { p: typeof ps[0]; i: number }) => { const [x, y] = see(p.x, p.y, z(p)); return <Dot key={i} x={x} y={y} c={p.c} s={1.15} /> }
  return <Lab title="A ring around a village. No straight road fits." tag={t > .9 && 'Now one flat cut is enough'} foot={<Run on={on} set={setOn} start="Lift the points" done={t >= 1} again={() => { setT(0); setOn(true) }} reset={() => { setOn(false); setT(0) }} />}>
    <Plane label="Points of a ring that are lifted by their distance from the middle" axes={false}>{t < .06 && <Areas at={(x, y) => sigmoid(s.at({ x, y }) * 1.6)} sure n={40} dep={[]} />}<Inside id="lift-in" /><g clipPath="url(#lift-in)">{low.map(dot)}{t > .06 && <path className="sheetM" d={`${path(sheet)}Z`} opacity={Math.min(1, t * 2)} />}{high.map(dot)}</g></Plane>
    <div><Key items={[[0, 'Village'], [1, 'Ring around it']]} /><Slide label="Lift and look from the side" min={0} max={1} step={.01} value={t} show={pct(t)} set={v => { setOn(false); setT(v) }} />
      <Say>{t < .06 ? 'This is the view from above. The colours show the border that the SVM found with the kernel trick.' : t < .85 ? 'Every point goes up by its distance from the middle. Points far outside go up the most.' : 'From the side, the ring is above and the village is below. One flat sheet separates them.'}</Say>
      <p className="small">New height of a point = x² + y², measured from the middle. The kernel trick gives the same answer without really lifting anything.</p></div></Lab>
}
export function SvmView() { const [m, set] = useState<'easy' | 'mixed' | 'ring'>('easy'); return <><Pick label="Choose the villages" value={m} set={set} items={[['easy', 'Clear gap'], ['mixed', 'Mixed'], ['ring', 'A ring: the kernel trick']]} />{m === 'ring' ? <Lift /> : <Road kind={m} key={m} />}</> }

/* ---------- decision tree ---------- */
const quest = { x: 'Heat', y: 'Damp' } as const, full = { x: 'temperature', y: 'humidity' } as const, playName = ['No cricket', 'Cricket']
function layout(t: Knot[]) { const at: Record<number, number> = {}; let n = 0; const go = (i: number): number => at[i] = t[i].f === undefined ? n++ : (go(t[i].l!) + go(t[i].r!)) / 2; go(0); return { at, n } }
function TreeDraw({ t, shown, way, now }: { t: Knot[]; shown: Set<number>; way: number[]; now?: number }) {
  const { at, n } = layout(t), deep = Math.max(...t.map(k => k.depth)), W = 460, H = Math.max(180, 62 + deep * 66), px = (i: number) => n < 2 ? W / 2 : 26 + at[i] * (W - 52) / (n - 1), py = (i: number) => 34 + t[i].depth * 66
  return <svg viewBox={`0 0 ${W} ${H}`} className="treeM" role="img" aria-label={`Decision tree with ${shown.size} places`}>{t.filter(k => k.up !== undefined && shown.has(k.id)).map(k => { const hot = way.includes(k.id), left = t[k.up!].l === k.id; return <g key={k.id}><path className={`twig ${hot ? 'hot' : ''}`} d={`M${px(k.up!)} ${py(k.up!)}L${px(k.id)} ${py(k.id)}`} />{k.depth < 3 && <text className="yn" x={(px(k.up!) + px(k.id)) / 2 + (left ? -13 : 13)} y={(py(k.up!) + py(k.id)) / 2 - 3}>{left ? 'yes' : 'no'}</text>}</g> })}
    {t.filter(k => shown.has(k.id)).map(k => { const open = k.f !== undefined && shown.has(k.l!), r = open ? 13 : 10 + Math.min(7, k.idx.length / 7), share = k.n[1] / (k.idx.length || 1), a = share * 6.283; return <g key={k.id} transform={`translate(${px(k.id)} ${py(k.id)})`} className={`knot ${way.includes(k.id) ? 'hot' : ''} ${now === k.id ? 'now' : ''}`}><circle r={r} className="k0" />{share > 0 && (share === 1 ? <circle r={r} className="k1" /> : <path className="k1" d={`M0 0V${-r}A${r} ${r} 0 ${share > .5 ? 1 : 0} 1 ${r * Math.sin(a)} ${-r * Math.cos(a)}Z`} />)}<circle r={r} className="rim2" />
      {open && k.depth < 3 && <text className="ask2" y={-r - 9}>{quest[k.f!]} &lt; {n1(k.t!)}?</text>}<title>{`${k.n[1]} good days, ${k.n[0]} bad days`}</title></g> })}</svg>
}
export function TreeView() {
  const ps = useMemo(() => sets.weather(), []), test = useMemo(() => sets.weather(77, 400), []), [depth, setDepth] = useState(3), [q, setQ] = useState<{ x: number; y: number } | null>(null), [st, setSt] = useState(9)
  const t = useMemo(() => grow(ps, ps.map((_, i) => i), depth, 1), [depth])
  const frames = useMemo(() => { const cuts = t.filter(k => k.f !== undefined); return [{ note: `${ps.length} days, good and bad ones mixed. Which question splits them best?`, n: 0, now: 0 }, ...cuts.map((k, i) => ({ note: `Is the ${full[k.f!]} below ${n1(k.t!)}? This cut makes the groups cleaner: gini goes from ${n2(k.gini)} to ${n2(k.gini - k.gain!)}.`, n: i + 1, now: k.id })), { note: 'The tree is ready. Click on the picture to send a new day through the questions.', n: cuts.length, now: -1 }] }, [t])
  const pl = usePlayback(frames, true, 1500, 22), f = frames[pl.i], cuts = t.filter(k => k.f !== undefined).slice(0, f.n), shown = new Set([0, ...cuts.flatMap(k => [k.l!, k.r!])]), ends = t.filter(k => shown.has(k.id) && !cuts.includes(k)), way = q && f.now < 0 ? fall(t, q).slice(0, st + 1) : []
  useLoop(!!q && st < 9, () => { setSt(st + 1) }, () => { }, 2.4)
  const score = (xs: typeof ps) => pct(mean(xs.map(p => +(leafOf(t, p) === p.c))))
  return <Lab title="Is today a good day for cricket?" tag={q && way.length === fall(t, q).length ? `Answer: ${playName[leafOf(t, q)].toLowerCase()}` : f.now < 0 && 'The tree is ready'} foot={<Player pl={pl} />}>
    <Plane label="Days by temperature and humidity, cut into boxes" x="Cool → hot" y="Dry → humid" axes={false} pick={(x, y) => { pl.play(false); pl.set(frames.length - 1); setQ({ x, y }); setSt(0) }} at={q ?? { x: 5, y: 5 }}>
      {ends.map(k => { const [a, b, c, d] = k.box; return <rect key={k.id} className={`leafM kb${k.c}`} x={X(a)} y={Y(d)} width={(c - a) * U} height={(d - b) * U} style={{ opacity: f.n ? .1 + .22 * (1 - k.gini * 2) : 0 }} /> })}
      {cuts.map(k => { const [a, b, c, d] = k.box; return <path key={k.id} className={`cutL ${f.now === k.id ? 'now' : ''}`} d={k.f === 'x' ? `M${X(k.t!)} ${Y(b)}V${Y(d)}` : `M${X(a)} ${Y(k.t!)}H${X(c)}`} /> })}
      {ps.map((p, i) => <Dot key={i} x={p.x} y={p.y} c={p.c} cls={f.now > 0 && f.n < frames.length - 1 && !t[f.now].idx.includes(i) ? 'dim' : ''} />)}{q && f.now < 0 && <New {...q} />}</Plane>
    <div><Key items={[[1, 'Good day'], [0, 'Bad day']]} /><TreeDraw t={t} shown={shown} way={way} now={f.now} /><Slide label="How deep the tree may grow" min={1} max={7} value={depth} set={v => { setDepth(v); setQ(null) }} />
      <Nums items={[['Right on these days', score(ps)], ['Right on 400 new days', score(test), depth > 5 ? 'It learned odd days by heart' : 'What really counts']]} /></div></Lab>
}

/* ---------- random forest ---------- */
export function ForestView() {
  const dark = useDark(), ps = useMemo(() => sets.weather(), []), test = useMemo(() => sets.weather(77, 400), []), all = useMemo(() => forest(ps, 40, 5, 2), []), [n, setN] = useState(12), [q, setQ] = useState({ x: 6, y: 5.4 })
  const small = useMemo(() => { const H = hues[dark ? 'dark' : 'light']; return all.map(f => print(22, 22, (i, j) => [...H[leafOf(f.tree, { x: (i + .5) / 2.2, y: 10 - (j + .5) / 2.2 })], dark ? 170 : 120])) }, [dark]), scores = useMemo(() => all.map(f => test.map(p => leafOf(f.tree, p))), [])
  const votes = all.slice(0, n).map(f => leafOf(f.tree, q)), yes = votes.filter(Boolean).length, right = (k: number) => mean(test.map((p, i) => +(+(mean(scores.slice(0, k).map(s => s[i])) > .5) === p.c))), curveS = useMemo(() => Array.from({ length: 40 }, (_, k) => right(k + 1)), []), single = mean(scores.slice(0, n).map(s => mean(s.map((v, i) => +(v === test[i].c)))))
  return <Lab title="Every tree saw different days. Together they vote." tag={`${yes} trees say cricket, ${n - yes} say no`}>
    <div><Plane label={`The votes of ${n} trees at every place`} x="Cool → hot" y="Dry → humid" axes={false} pick={(x, y) => setQ({ x, y })} at={q}><Areas at={(x, y) => mean(all.slice(0, n).map(f => leafOf(f.tree, { x, y })))} sure n={48} dep={[n]} soft={.32} />{ps.map((p, i) => <Dot key={i} x={p.x} y={p.y} c={p.c} s={.9} />)}<New {...q} /></Plane><p className="small">Strong colour: the trees agree. Pale: they disagree. Click to ask about another day.</p></div>
    <div><Key items={[[1, 'Cricket'], [0, 'No cricket']]} /><Slide label="Number of trees" min={1} max={40} value={n} set={setN} />
      <ul className="grove">{small.slice(0, n).map((h, i) => <li key={i} className={`k${votes[i]}`}><img src={h} alt={`Tree ${i + 1} says ${playName[votes[i]].toLowerCase()}`} /><i style={{ left: `${q.x * 10}%`, bottom: `${q.y * 10}%` }} /></li>)}</ul>
      <Nums items={[['One tree alone', pct(single), 'on 400 new days, on average'], ['All of them together', pct(right(n)), 'on the same new days']]} />
      <Lines rows={[{ t: 'Right answers', v: curveS, c: 0 }]} xs={curveS.map((_, i) => i + 1)} bottom={.7} top={1} mark={n - 1} label="Right answers on new days" x="Trees" show={pct} /></div></Lab>
}

/* ---------- boosting ---------- */
export function BoostView() {
  const ps = useMemo(() => { const r = rng(8); return Array.from({ length: 34 }, (_, i) => { const x = .4 + i * 9.2 / 33; return { x, y: truth(x) + gauss(r) * .45 } }) }, []), [rate, setRate] = useState(.4), b = useMemo(() => boost(ps, 30, rate), [rate])
  const err = useMemo(() => Array.from({ length: 31 }, (_, k) => mean(ps.map(p => (p.y - b.at(p.x, k)) ** 2))), [b]), frames = useMemo(() => err.map((e, k) => ({ k, note: k === 0 ? `The first guess is the average of all values: ${n1(b.base)}. Much is still wrong.` : k === 30 ? `30 tiny trees together. The mistake fell from ${n2(err[0])} to ${n2(e)}.` : `Tree ${k} cuts at ${n1(b.stumps[k - 1].t)}. We use ${pct(rate)} of its repair, and the mistake is now ${n2(e)}.` })), [b])
  const pl = usePlayback(frames, true, 700, 8), k = pl.i, s = b.stumps[Math.min(29, k)]
  return <Lab title="A chain of tiny trees" tag={k === 30 && '30 trees'} foot={<Player pl={pl} />}>
    <div><h4>The guess so far</h4><Plane label={`A step-shaped curve made of ${k} trees`} x="Input" y="Answer">{ps.map((p, i) => <path key={i} className="errL soft2" d={`M${X(p.x)} ${Y(p.y)}V${Y(b.at(p.x, k))}`} />)}<path className="mainL s0" d={curve(x => b.at(x, k), 0, 10, 300)} />{ps.map((p, i) => <Dot key={i} x={p.x} y={p.y} c={1} s={.95} />)}</Plane></div>
    <div><h4>What is still wrong, and the next tree</h4><Plane label="The remaining mistakes around zero, and the next tree" x="Input"><path className="hairM" d={`M${X(0)} ${Y(5)}H${X(10)}`} />{k < 30 && <path className="mainL s2" d={`M${X(0)} ${Y(5 + s.l)}H${X(s.t)}V${Y(5 + s.r)}H${X(10)}`} />}{ps.map((p, i) => <Dot key={i} x={p.x} y={5 + p.y - b.at(p.x, k)} c={1} s={.85} cls="move" />)}</Plane></div>
    <div className="rowM"><div><Key items={[[1, 'Data, and what is left over'], [0, 'All trees together'], [2, 'The next tree']]} /><Slide label="Learning rate: how much of each repair to use" min={.05} max={1} step={.05} value={rate} set={setRate} show={pct(rate)} /></div><Lines rows={[{ t: 'Mistake', v: err, c: 0 }]} mark={k} label="The mistake after every tree" x="Trees" h={130} /></div></Lab>
}
