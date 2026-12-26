import { useMemo, useRef, useState } from 'react'
import { usePlayback } from '../components/Stage'
import { Bars, Check, Dot, Key, Lab, Lines, Nums, Pick, Plane, Player, Run, SHAPE, Say, Slide, U, X, Y, css, n1, onTop, path, pct, signed, useDark, useLoop } from './kit'
import { Learner, MAZE, MOVES, dbscan, elbow, hierarchy, kmeans, pca, sets, type XY } from './math'

const Star = ({ x, y, c }: { x: number; y: number; c: number }) => <g className={`centre k${c}`} style={{ transform: `translate(${X(x)}px, ${Y(y)}px)` }}><circle r="15" /><path d={SHAPE[c]} transform="scale(1.35)" /></g>

/* ---------- k-means ---------- */
const spots = { groups: () => sets.groups(), moons: () => sets.moons() }
export function KMeansView() {
  const [kind, setKind] = useState<'groups' | 'moons'>('groups'), ps = useMemo(() => spots[kind](), [kind]), [k, setK] = useState(4), [seed, setSeed] = useState(1), [far, setFar] = useState(false)
  const shots = useMemo(() => kmeans(ps, k, seed, far), [ps, k, seed, far]), bend = useMemo(() => elbow(ps), [ps])
  const frames = useMemo(() => shots.map((s, i) => { const before = shots[i - 2]?.mine ?? [], n = s.mine.filter((m, j) => m !== before[j]).length; return { s, note: s.s === 1 ? `${k} centres are dropped on ${far ? 'dots that are far apart' : 'random dots'}.` : s.s === 2 ? `Every dot joins its nearest centre. ${i > 1 ? `${n} ${n === 1 ? 'dot changes' : 'dots change'} the group.` : ''}` : s.s === 3 ? 'Every centre moves to the middle of its dots.' : 'No dot changes its group any more. Finished.' } }), [shots])
  const pl = usePlayback(frames, true, 900, 10), f = frames[pl.i].s, seen = shots.slice(0, pl.i + 1), costs = seen.filter(s => s.s > 1).map(s => s.cost)
  return <Lab title="Where should the tea stalls stand?" tag={f.s === 4 && `Finished after ${shots.filter(s => s.s === 3).length} moves`} foot={<Player pl={pl} />}>
    <Plane label={`Dots in ${k} groups with their centres`} axes={false}>
      {f.s > 1 && ps.map((p, i) => <path key={i} className={`spoke s${f.mine[i]}`} d={`M${X(p.x)} ${Y(p.y)}L${X(f.centers[f.mine[i]][0])} ${Y(f.centers[f.mine[i]][1])}`} />)}
      {f.centers.map((_, c) => <path key={c} className={`walkL s${c}`} d={path(seen.map(s => s.centers[c]))} />)}
      {ps.map((p, i) => <Dot key={i} x={p.x} y={p.y} c={f.mine[i]} />)}{f.centers.map(([x, y], c) => <Star key={c} x={x} y={y} c={c} />)}</Plane>
    <div><Pick label="The town" value={kind} set={setKind} items={[['groups', 'Four groups'], ['moons', 'Two half moons']]} /><Slide label="K: how many centres" min={1} max={6} value={k} set={setK} />
      <div className="row"><button onClick={() => setSeed(seed + 1)}>New start</button><Check label="Start far apart (k-means++)" on={far} set={setFar} /></div>
      <Nums items={[['Total distance, squared', Number.isNaN(f.cost) ? '–' : Math.round(f.cost), `The best for K = ${k} is about ${Math.round(bend[k - 1])}`]]} />
      <Lines rows={[{ t: 'Total distance', v: bend, c: 0 }]} xs={bend.map((_, i) => i + 1)} mark={k - 1} label="Elbow chart: the best result for every K" x="K" show={v => String(Math.round(v))} />
      {costs.length > 1 && f.s === 4 && <Say>{kind === 'moons' ? 'K-means likes round groups, so it cuts the moons apart. Look at DBSCAN for this shape.' : f.cost > bend[k - 1] * 1.15 ? 'This start was unlucky: the centres got stuck in a worse place. Press “New start”.' : 'The total distance fell with every step, and now it cannot fall any more.'}</Say>}</div></Lab>
}

/* ---------- DBSCAN ---------- */
export function DbscanView() {
  const [kind, setKind] = useState<'groups' | 'moons'>('moons'), base = useMemo(() => [...spots[kind](), ...[[.8, 9.2], [9.4, .7], [9.2, 9.3], [.9, .8]].map(([x, y]) => ({ x, y, c: -1 }))], [kind]), [eps, setEps] = useState(.9), [min, setMin] = useState(4), [versus, setVersus] = useState(false)
  const shots = useMemo(() => dbscan(base, eps, min), [base, eps, min]), rival = useMemo(() => kmeans(base, kind === 'moons' ? 2 : 4, 3, true).at(-1)!.mine, [base, kind])
  const frames = useMemo(() => shots.map((s, i) => ({ s, note: s.s === 1 ? `This dot has ${s.near} ${s.near === 1 ? 'dot' : 'dots'} within reach, itself included. It needs ${min}, so it is noise for now.` : s.s === 2 ? `${s.near} dots within reach: enough. Group ${s.g + 1} starts here.` : s.s === 3 ? s.kind[s.at] === 'core' ? `Also ${s.near} dots within reach, so the group runs on.` : 'Too few neighbours to run on. It is the edge of the group.' : `Finished: ${s.g + 1} ${s.g === 0 ? 'group' : 'groups'}, and ${s.kind.filter(x => x === 'noise').length} dots are noise.`, i })), [shots])
  const pl = usePlayback(frames, true, 90, 1.2), f = frames[pl.i].s, p = f.at >= 0 ? base[f.at] : null, show = versus && f.s === 4
  return <Lab title="A rumour spreads through the crowd" tag={f.s === 4 && (show ? 'The same dots with K-means' : `${f.g + 1} ${f.g === 0 ? 'group' : 'groups'} found`)} foot={<Player pl={pl} />}>
    <div><Plane label="Dots that join groups through their neighbours" axes={false}>{p && <circle className="reach" cx={X(p.x)} cy={Y(p.y)} r={eps * U} />}{base.map((q, i) => { const c = show ? rival[i] : f.label[i]; return <Dot key={i} x={q.x} y={q.y} c={c < 0 ? -1 : c % 6} s={f.at === i ? 1.7 : f.kind[i] === 'core' ? 1.1 : .9} cls={f.kind[i] === 'new' ? 'dim' : f.at === i ? 'ringed' : ''} /> })}</Plane>
      <Key items={[...Array.from({ length: Math.min(6, f.g + 1) }, (_, i) => [i, `Group ${i + 1}`] as [number, string])]} /></div>
    <div><Pick label="The crowd" value={kind} set={setKind} items={[['moons', 'Two half moons'], ['groups', 'Four groups']]} /><Slide label="Reach: how far one dot can look" min={.3} max={2.4} step={.1} value={eps} set={setEps} show={n1(eps)} /><Slide label="Neighbours needed to run on" min={2} max={10} value={min} set={setMin} />
      <Nums items={[['Groups', f.g + 1], ['Noise', f.kind.filter(x => x === 'noise').length, 'grey dots'], ['Not visited', f.kind.filter(x => x === 'new').length]]} /><Check label="Compare with K-means at the end" on={versus} set={b => { setVersus(b); if (b) { pl.play(false); pl.set(frames.length - 1) } }} />
      <Say>{eps < .6 ? 'The reach is so short that groups break into pieces.' : eps > 1.6 ? 'The reach is so long that separate groups can run into one.' : show ? 'K-means cuts straight through the moons, and puts the lonely dots into a group too.' : 'Nobody has to say how many groups there are. The reach decides it.'}</Say></div></Lab>
}

/* ---------- hierarchical ---------- */
const guests = ([[1.4, 2.2], [2.3, 1.5], [2.6, 3], [7.2, 1.7], [8.1, 2.5], [4.4, 7.6], [5.3, 8.4], [5.6, 7.1], [8.4, 7.4], [9.1, 8.3], [6.7, 2.9], [3.4, 8.3]] as XY[]).map(([x, y]) => ({ x, y })), letter = (i: number) => String.fromCharCode(65 + i)
export function HierView() {
  const ms = useMemo(() => hierarchy(guests), []), n = guests.length, name = (id: number): string => id < n ? letter(id) : ms[id - n].items.map(letter).sort().join('')
  const frames = useMemo(() => [{ k: 0, note: 'At first everybody is alone: 12 small groups.' }, ...ms.map((m, i) => ({ k: i + 1, note: `${name(m.a)} and ${name(m.b)} are the closest groups. Their distance is ${n1(m.d)}, so they join.` }))], []), pl = usePlayback(frames, true, 1100, 12), k = pl.i, [cut, setCut] = useState(3.2), top = ms.at(-1)!.d * 1.08
  // the leaves stand in the order of the finished tree, so no lines cross
  const order = useMemo(() => { const go = (id: number): number[] => id < n ? [id] : [...go(ms[id - n].a), ...go(ms[id - n].b)]; return go(n + ms.length - 1) }, []), xOf: Record<number, number> = {}, hOf: Record<number, number> = {}; order.forEach((g, i) => { xOf[g] = 34 + i * 34; hOf[g] = 0 }); ms.forEach((m, i) => { xOf[n + i] = (xOf[m.a] + xOf[m.b]) / 2; hOf[n + i] = m.d })
  const y = (d: number) => 262 - d / top * 236, live = ms.slice(0, k).filter(m => m.d <= cut), group = guests.map((_, i) => i); live.forEach(m => { const g = Math.min(...m.items.map(q => group[q])); m.items.forEach(q => { group[q] = g }) })
  const ids = [...new Set(order.map(g => group[g]))], color = (i: number) => ids.length > 6 ? group.filter(g => g === group[i]).length > 1 ? 0 : -1 : ids.indexOf(group[i]), last = ms[k - 1], svg = useRef<SVGSVGElement>(null)
  return <Lab title="Who belongs together?" tag={k === ms.length && `${ids.length} ${ids.length === 1 ? 'group' : 'groups'} below the cut`} foot={<Player pl={pl} />}>
    <Plane label="Twelve guests on a map, joined step by step" axes={false}>{ms.slice(0, k).map((m, i) => { const mid = (q: number): XY => { const it = q < n ? [q] : ms[q - n].items; return [it.reduce((s, g) => s + guests[g].x, 0) / it.length, it.reduce((s, g) => s + guests[g].y, 0) / it.length] }, [a, b] = [mid(m.a), mid(m.b)]; return <path key={i} className={`joinL ${i === k - 1 ? 'now' : ''} ${m.d > cut ? 'gone' : ''}`} d={path([a, b])} /> })}
      {guests.map((g, i) => <Dot key={i} x={g.x} y={g.y} c={color(i)} s={last?.items.includes(i) ? 1.9 : 1.6} cls={last?.items.includes(i) && k < ms.length ? 'ringed' : ''} />)}{guests.map((g, i) => <text key={i} className="tagM" x={X(g.x) + 17} y={Y(g.y) - 11}>{letter(i)}</text>)}</Plane>
    <div><svg ref={svg} viewBox="0 0 440 296" className="treeM dendro" role="img" aria-label={`Tree of ${k} joins`} onPointerDown={e => { const p = new DOMPoint(0, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse()); setCut(Math.max(.4, Math.min(top, (262 - p.y) / 236 * top))) }}>
      {ms.slice(0, k).map((m, i) => <path key={i} className={`bracket ${m.d > cut ? 'gone' : ''} ${i === k - 1 ? 'now' : ''}`} d={`M${xOf[m.a]} ${y(hOf[m.a])}V${y(m.d)}H${xOf[m.b]}V${y(hOf[m.b])}`} />)}{order.map(g => <g key={g} transform={`translate(${xOf[g]} 264)`}><path className={`dotK k${color(g) < 0 ? 'n' : color(g)}`} d={SHAPE[Math.max(0, color(g))]} /><text y="20">{letter(g)}</text></g>)}
      <path className="mainL dash s1 thin2" d={`M14 ${y(cut)}H430`} /><text className="cutT" x="424" y={y(cut) - 10}>cut</text></svg>
      <Slide label="Where to cut the tree" min={.4} max={+top.toFixed(1)} step={.1} value={+cut.toFixed(1)} set={setCut} show={n1(cut)} /><Say>{k < ms.length ? 'The height of each bar is the distance between the two groups that it joins.' : `Everything below the cut stays together: ${ids.map(g => guests.map((_, i) => i).filter(i => group[i] === g).map(letter).join('')).join(', ')}.`}</Say></div></Lab>
}

/* ---------- PCA ---------- */
export function PcaView() {
  const ps = useMemo(() => sets.stretched(), []), c = useMemo(() => pca(ps), [ps]), [a, setA] = useState(2.1), [flat, setFlat] = useState(0), [on, setOn] = useState<'' | 'turn' | 'flat'>(''), kept = c.kept(a), turns = Array.from({ length: 61 }, (_, i) => c.kept(i * Math.PI / 60)), ux = Math.cos(a), uy = Math.sin(a), goal = (c.best + Math.PI) % Math.PI, at = Math.round((a % Math.PI) / Math.PI * 60)
  useLoop(!!on, () => { if (on === 'turn') { const d = goal - a; setA(Math.abs(d) < .01 ? goal : a + d * .09); return Math.abs(d) < .01 } const v = Math.min(1, flat + .03); setFlat(v); return v >= 1 }, () => setOn(''), 40)
  const end = (s: number): XY => [c.mx + ux * s, c.my + uy * s]
  return <Lab title="Find the best shadow of a cloud" tag={kept > c.kept(c.best) - .001 && 'This is the first component'} foot={<div className="controls"><button className="main" onClick={() => { setFlat(0); setOn('turn') }}>Find the best line</button><button onClick={() => { if (flat) { setOn(''); setFlat(0) } else setOn('flat') }}>{flat ? 'Back to two numbers' : 'Flatten'}</button><button onClick={() => { setOn(''); setFlat(0); setA(2.1) }}>Reset</button></div>}>
    <div><Plane label={`A cloud of dots and a line through it. The line keeps ${pct(kept)}.`} x="First number" y="Second number" pick={(x, y) => { setOn(''); setA((Math.atan2(y - c.my, x - c.mx) + Math.PI * 2) % Math.PI) }} at={{ x: end(3)[0], y: end(3)[1] }}><path className="mainL sink" d={path([end(-5), end(5)])} />
      {ps.map((p, i) => { const t = (p.x - c.mx) * ux + (p.y - c.my) * uy, [sx, sy] = end(t); return <g key={i}><path className="dropL" d={path([[p.x + (sx - p.x) * flat, p.y + (sy - p.y) * flat], [sx, sy]])} /><circle className="shadeM" cx={X(sx)} cy={Y(sy)} r="4" /><Dot x={p.x + (sx - p.x) * flat} y={p.y + (sy - p.y) * flat} c={0} /></g> })}</Plane><p className="small">Click or drag to turn the line.</p></div>
    <div><Slide label="Turn the line" min={0} max={180} value={Math.round(a / Math.PI * 180) % 181} set={v => { setOn(''); setA(v * Math.PI / 180) }} show={`${Math.round(a / Math.PI * 180)}°`} /><Bars label="How much of the spread is kept" items={[{ t: 'On the line', v: kept, show: pct(kept), c: 0, on: true }, { t: 'Lost', v: 1 - kept, show: pct(1 - kept), c: 1 }]} />
      <Lines rows={[{ t: 'Kept', v: turns, c: 0 }]} xs={turns.map((_, i) => i * 3)} mark={at} top={1} label="What every direction would keep" x="Angle" show={pct} xshow={v => `${v}°`} />
      <Say>{flat > .95 ? `Each dot now needs one number instead of two, and ${pct(kept)} of the spread is still there.` : kept > .9 ? 'The shadows are spread out widely. This direction says a lot about the dots.' : kept < .3 ? 'The shadows fall on top of each other. Most of the picture would be lost.' : 'Turn the line until the shadows are spread as widely as possible.'}</Say></div></Lab>
}

/* ---------- learning by trying ---------- */
export function QView() {
  const dark = useDark(), bot = useRef(new Learner()), [, tick] = useState(0), [on, setOn] = useState(false), [curious, setCurious] = useState(.25), [fast, setFast] = useState(2), b = bot.current, G = 70, W = MAZE[0].length * G, H = MAZE.length * G, way = b.wins ? b.route() : [], solved = way.length > 1 && MAZE[way.at(-1)![1]][way.at(-1)![0]] === 'G'
  const field = (x: number, y: number) => { const q = b.q[y][x], v = Math.max(...q), seen = q.some(a => a), [dx, dy] = MOVES[b.best(x, y)]; return { v, seen, dx, dy, col: signed(seen ? v > 0 ? v / 9 : Math.min(...q) / 14 : 0, dark) } }
  useLoop(on, () => { const n = fast === 1 ? 1 : fast === 2 ? 3 : 60; for (let i = 0; i < n; i++) if (b.move(curious)) b.home(); tick(t => t + 1); return b.games >= 400 }, () => setOn(false), fast === 1 ? 5 : 20)
  return <Lab title="A robot looks for the treasure" tag={solved && `It knows a way: ${way.length - 1} moves`} foot={<Run on={on} set={setOn} start="Let it play" reset={() => { setOn(false); bot.current = new Learner(3 + b.games); tick(t => t + 1) }} />}>
    <div><svg viewBox={`-2 -2 ${W + 4} ${H + 4}`} className="mazeM" role="img" aria-label={`Maze after ${b.games} games, ${b.wins} won`}>{MAZE.map((r, y) => [...r].map((c, x) => { const { col } = field(x, y); return <g key={`${x}${y}`} transform={`translate(${x * G} ${y * G})`}><rect x="2" y="2" width={G - 4} height={G - 4} rx="9" className={c === '#' ? 'wallM' : ''} fill={c === 'X' ? 'var(--ink)' : css(col)} />
      {c === 'G' && <path className="gemM" d="M35 14l6.500 13.500 14.500 2-10.500 10 2.500 14.500L35 47l-13 7 2.500-14.500-10.500-10 14.500-2Z" />}{c === 'X' && <text x="35" y="37" className="holeT">hole</text>}{c === '#' && <path className="brickM" d="M5 24H65M5 46H65M26 5V24M48 5V24M15 24V46M37 24V46M57 24V46M26 46V65M48 46V65" />}</g> }))}
      {solved && <path className="routeM" d={'M' + way.map(([x, y]) => `${x * G + G / 2} ${y * G + G / 2}`).join('L')} />}
      {MAZE.map((r, y) => [...r].map((c, x) => { const { v, seen, col, dx, dy } = field(x, y); return seen && c !== '#' && c !== 'G' && c !== 'X' && <g key={`a${x}${y}`} transform={`translate(${x * G} ${y * G})`}><path className="arrowM" stroke={onTop(col)} d="M-9 0H9M3-6l6 6-6 6" transform={`translate(35 30) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`} /><text className="valM" fill={onTop(col)} x="35" y="56">{n1(v)}</text></g> }))}<g className="ballM" style={{ transform: `translate(${b.x * G + 35}px, ${b.y * G + 35}px)`, transitionDuration: fast === 1 ? '.18s' : '0s' }}><circle r="17" /><path d="M-6-3v.1M6-3v.1M-6 5q6 6 12 0" /></g></svg><p className="small">Orange: a good place to be. Purple: danger is near. The arrow is the best move it knows.</p></div>
    <div><Slide label="Curiosity: how often it tries a random move" min={0} max={1} step={.05} value={curious} set={setCurious} show={pct(curious)} /><Pick label="Speed" value={fast} set={setFast} items={[[1, 'Watch each move'], [2, 'Fast'], [3, 'Very fast']]} />
      <Nums items={[['Games played', b.games], ['Treasure found', b.wins], ['In the last 20 games', b.last.length ? `${b.last.filter(Boolean).length} of ${b.last.length}` : '–']]} />
      <Say>{!b.games ? 'It knows nothing yet. Every arrow has to be learned by walking.' : !b.wins ? 'It has only met holes so far. Purple warns it next time.' : solved ? 'The value flowed back from the treasure to the start, so now it knows the way. Curious moves still make it fall sometimes.' : 'It found the treasure at least once. Now the good value spreads backwards, one field per visit.'}</Say></div></Lab>
}
