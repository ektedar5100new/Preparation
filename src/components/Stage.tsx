import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { trace, type Frame, type Panel, type Tone } from '../viz'
import { follow, type Track } from '../viz/track'
import type { Problem } from '../data'

const spring = { type: 'spring', stiffness: 420, damping: 34 } as const
const glide = { type: 'spring', stiffness: 210, damping: 25 } as const // slower, so the eye can follow a swap
const cls = (t?: Tone) => t ? `t-${t}` : ''
const byIndex = (ptr: Record<string, number> = {}) => {
  const m: Record<number, string[]> = {}
  for (const [k, i] of Object.entries(ptr)) (m[i] ??= []).push(k)
  return m
}

/** How an item got to its place in this frame: it hopped there, it is brand new, or it just stayed. */
const came = (t: Track | undefined, i: number) => !t || t.from[i] === i || t.from[i] === undefined ? '' : t.from[i] < 0 ? 'fresh' : t.from[i] < i ? 'hopUp' : 'hopDown'

function Arr({ p, id, t }: { p: Extract<Panel, { k: 'arr' }>; id: string; t?: Track }) {
  const at = byIndex(p.ptr), long = p.v.some(x => String(x).length > 4)
  const n = p.v.length, extra = Object.values(p.ptr ?? {}).some(i => i >= n)
  return <div className={`arr ${long ? 'long' : ''}`} style={{ '--n': n + (extra ? 1 : 0) } as React.CSSProperties}>
    {n === 0 && !extra && <span className="none">empty</span>}
    {[...p.v, ...(extra ? [null] : [])].map((x, i) => {
      const inW = p.win && i >= p.win[0] && i <= p.win[1], key = t?.key[i] ?? String(i)
      return <div key={i} className={`col ${inW ? 'in' : ''} ${p.win && i === p.win[0] ? 'first' : ''} ${p.win && i === p.win[1] ? 'last' : ''}`}>
        {x === null ? <div className="cell ghost">end</div> : <motion.div key={key} layoutId={`${id}-c${key}`} layout="position" transition={spring} className="tok"><div className={came(t, i)}><div className={`cell ${cls(p.hl?.[i])}`} style={{ '--i': i } as React.CSSProperties}>{x === ' ' ? '␣' : x}</div></div></motion.div>}
        {!p.noIdx && x !== null && <small>{i}</small>}
        {(at[i] ?? []).map(k => <motion.b key={k} layoutId={`${id}-${k}`} transition={spring} className="ptr">{k}</motion.b>)}
      </div>
    })}
  </div>
}

function Line({ p }: { p: Extract<Panel, { k: 'stack' | 'queue' }> }) {
  const seen: Record<string, number> = {}
  const items = p.v.map((x, i) => ({ x, i, key: `${x}#${seen[x] = (seen[x] ?? 0) + 1}` }))
  return <div className={p.k}>
    <AnimatePresence mode="popLayout" initial={false}>
      {items.map(({ x, i, key }) => <motion.div key={p.k === 'stack' ? `${i}-${x}` : key} layout transition={spring}
        initial={p.k === 'stack' ? { y: -26, opacity: 0 } : { x: 30, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }}
        exit={p.k === 'stack' ? { y: -26, opacity: 0 } : { x: -30, opacity: 0 }} className={`cell ${cls(p.hl?.[i])}`}>{x}</motion.div>)}
    </AnimatePresence>
    {!items.length && <span className="none">empty</span>}
  </div>
}

function List({ p, id }: { p: Extract<Panel, { k: 'list' }>; id: string }) {
  const X = (i: number) => 34 + i * 66, W = p.v.length * 66 + 4, at = byIndex(p.ptr)
  return <svg className="draw" viewBox={`0 0 ${W} 124`} style={{ maxWidth: W * 1.75 }}>
    {p.next.map((j, i) => {
      if (j < 0) return null
      const a = X(i), b = X(j), dir = Math.sign(b - a), near = Math.abs(j - i) === 1
      const d = near ? `M${a + dir * 20} 56H${b - dir * 24}` : `M${a + dir * 12} ${dir > 0 ? 39 : 73}Q${(a + b) / 2} ${dir > 0 ? 0 : 112} ${b - dir * 12} ${dir > 0 ? 36 : 77}`
      const [hx, hy, ang] = near ? [b - dir * 22, 56, dir > 0 ? 0 : 180] : [b - dir * 11, dir > 0 ? 38 : 75, dir > 0 ? 58 : 238]
      return <motion.g key={`${i}-${j}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`link ${dir < 0 ? 'back' : ''} ${near ? '' : 'skip'}`}>
        <path className="draws" pathLength={1} d={d} fill="none" /><path className="tip" d="M-9 -6L0 0L-9 6" fill="none" transform={`translate(${hx} ${hy}) rotate(${ang})`} />
      </motion.g>
    })}
    {p.v.map((x, i) => <g key={i} className={`dot ${cls(p.hl?.[i])}`}><circle cx={X(i)} cy="56" r="19" /><text x={X(i)} y="57">{x}</text></g>)}
    {Object.entries(p.ptr ?? {}).map(([k, i]) => { const o = at[i].indexOf(k); return <motion.text key={id + k} className="ptr" initial={false} animate={{ x: X(i), y: 92 + o * 14 }} transition={spring}>{k}</motion.text> })}
  </svg>
}

/** Stable drawing order, so React keeps every circle and only moves it. */
const order = (t: Track | undefined, i: number) => t?.key[i] ? +t.key[i].slice(1) : i

function Tree({ p, t }: { p: Extract<Panel, { k: 'tree' }>; t?: Track }) {
  const ids = Object.keys(p.v).map(Number)
  const { pos, W, H } = useMemo(() => {
    const has = new Set(ids), pos: Record<number, [number, number]> = {}; let x = 0, H = 0
    const go = (i: number, d: number) => { if (!has.has(i)) return; go(2 * i, d + 1); pos[i] = [28 + x++ * 42, 28 + d * 54]; H = Math.max(H, d); go(2 * i + 1, d + 1) }
    go(1, 0); return { pos, W: Math.max(120, 56 + (x - 1) * 42), H: 62 + H * 54 }
  }, [ids.join()])
  if (!ids.length) return <span className="none">empty</span>
  return <svg className="draw" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: Math.min(W * 1.45, 520) }}>
    {ids.filter(i => i > 1).map(i => { const a = pos[i >> 1], b = pos[i]; return a && b && <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} pathLength={1} className="edge draws" /> })}
    {[...ids].sort((a, b) => order(t, a) - order(t, b)).map(i => <g key={t?.key[i] ?? i} className={`dot glide ${cls(p.hl?.[i])}`} style={{ transform: `translate(${pos[i][0]}px,${pos[i][1]}px)` }}>
      <g className={came(t, i) === 'fresh' ? 'plant' : ''}><circle r="17" /><text y="1">{p.v[i]}</text></g>{p.tag?.[i] !== undefined && <text key={p.tag[i]} className="tag val" x="25" y="-15">{p.tag[i]}</text>}</g>)}
  </svg>
}

function Graph({ p }: { p: Extract<Panel, { k: 'graph' }> }) {
  const xs = p.n.map(n => n.x), ys = p.n.map(n => n.y), wide = Math.max(...xs), U = wide > 6 ? 54 : 74, V = 62
  const W = wide * U + 56, H = Math.max(...ys) * V + 66, X = (i: number) => 28 + p.n[i].x * U, Y = (i: number) => 34 + p.n[i].y * V
  return <svg className="draw" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: W * 1.25 }}>
    {p.e.map(([a, b, o], i) => {
      const x1 = X(a), y1 = Y(a), x2 = X(b), y2 = Y(b), L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L
      const back = !o?.dir && p.hl?.[b] === 'a' && p.hl?.[a] !== 'a'
      return <g key={i} className={`edge ${cls(o?.tone)}`}><line x1={x1 + ux * 18} y1={y1 + uy * 18} x2={x2 - ux * 20} y2={y2 - uy * 20} />
        {o?.tone && o.tone !== 'x' && <motion.circle key={o.tone} className="spark" r="6" initial={{ cx: back ? x2 : x1, cy: back ? y2 : y1, opacity: 1 }} animate={{ cx: back ? x1 : x2, cy: back ? y1 : y2, opacity: [1, 1, 0] }} transition={{ duration: .7, ease: 'easeInOut' }} />}
        {o?.dir && <path d="M-9 -6L0 0L-9 6" fill="none" transform={`translate(${x2 - ux * 20} ${y2 - uy * 20}) rotate(${Math.atan2(uy, ux) * 180 / Math.PI})`} />}
        {o?.t && <text key={o.t} className="val" x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 14}>{o.t}</text>}</g>
    })}
    {p.n.map((n, i) => <g key={i} className={`dot ${cls(p.hl?.[i])}`}><circle cx={X(i)} cy={Y(i)} r="17" /><text x={X(i)} y={Y(i) + 1}>{n.t}</text>
      {p.tag?.[i] !== undefined && <text key={p.tag[i]} className="tag val" x={X(i)} y={Y(i) - 25}>{p.tag[i]}</text>}</g>)}
  </svg>
}

function Grid({ p }: { p: Extract<Panel, { k: 'grid' }> }) {
  const n = Math.max(...p.v.map(r => r.length)), wide = p.v.some(r => r.some(x => String(x).length > 4))
  const heads = !!p.row, big = heads && p.row!.some(r => String(r).length > 2)
  return <div className={`grid2 ${wide ? 'wide' : ''}`} style={{ gridTemplateColumns: `${heads ? (big ? '64px ' : '28px ') : ''}repeat(${n}, minmax(0, var(--g)))` }}>
    {p.col && <>{heads && <i />}{p.col.map((c, i) => <i key={i}>{c}</i>)}</>}
    {p.v.map((r, i) => <div key={i} style={{ display: 'contents' }}>{heads && <i>{p.row![i]}</i>}{r.map((x, j) => <div key={j} className={`cell ${cls(p.hl?.[`${i},${j}`])}`} style={{ '--i': i + j } as React.CSSProperties}><span key={x} className="val">{x}</span></div>)}</div>)}
  </div>
}

function Bars({ p, id, t }: { p: Extract<Panel, { k: 'bars' }>; id: string; t?: Track }) {
  const n = p.v.length, lo = Math.min(...p.v), M = Math.max(...p.v, p.line ?? 0, 1), base = lo > 20 ? lo - (M - lo) * .5 : 0, head = p.tall ? 22 + p.tall * 22 : 0
  const w = Math.min(46, 420 / n), W = n * w + 12, h = (x: number) => 6 + 106 * (x - base) / (M - base), at = byIndex(p.ptr), rows = Math.max(p.tall ? 1 : 0, ...Object.values(at).map(a => a.length)), X = (i: number) => 6 + i * w
  // the arc of a comparison starts just above each number, and its badge sits in the free space on top
  const top = (i: number) => 112 - h(p.v[i]) - (p.up?.includes(i) ? 16 : 0)
  return <svg className="draw" viewBox={`0 ${-head} ${W} ${152 + head + rows * 14}`} style={{ maxWidth: W * (p.tall ? 1.6 : 1.4) }}>
    {p.win && <motion.rect className="zone" rx="9" y={-head + 24} height={114 + head} initial={false} animate={{ x: X(p.win[0]) - 1, width: (p.win[1] - p.win[0] + 1) * w + 2 }} transition={spring} />}
    {p.water && <motion.rect className="water" x={6 + p.water[0] * w + w / 2} width={(p.water[1] - p.water[0]) * w} initial={{ y: 132, height: 0 }} animate={{ y: 132 - h(p.water[2]), height: h(p.water[2]) }} transition={{ duration: .5 }} />}
    {p.v.map((_, i) => i).sort((a, b) => order(t, a) - order(t, b)).map(i => {
      const x = p.v[i], go = came(t, i)
      return <motion.g key={t?.key[i] ?? i} initial={false} animate={{ x: X(i), y: p.up?.includes(i) ? -16 : 0 }} transition={glide}><g key={go ? `${go}${i}` : 'still'} className={go === 'fresh' ? 'plant' : go}>
        <g className={`bar ${cls(p.hl?.[i])}`} style={{ '--i': i } as React.CSSProperties}><motion.rect x="4" width={w - 8} rx="5" initial={false} animate={{ y: 132 - h(x), height: h(x) }} transition={spring} /><text x={w / 2} y={124 - h(x)}>{x}</text></g></g></motion.g>
    })}
    {p.line !== undefined && <motion.line className="limit" x1="2" x2={W - 2} initial={false} animate={{ y1: 132 - h(p.line), y2: 132 - h(p.line) }} transition={spring} />}
    <line className="edge" x1="2" x2={W - 2} y1="133" y2="133" />
    {Object.entries(p.ptr ?? {}).map(([k, i]) => <motion.text key={id + k} className="ptr" initial={false} animate={{ x: X(i) + w / 2, y: 148 + at[i].indexOf(k) * 14 }} transition={spring}>{k}</motion.text>)}
    {p.cmp?.map(([i, j, s, tone], k) => {
      const a = X(i) + w / 2, b = X(j) + w / 2, m = (a + b) / 2, half = s.length * 4 + 7, y = -head + 12 + (p.tall === 2 && k % 2 ? 23 : 0)
      return <g key={`${i}-${j}-${s}`} className={`duel ${cls(tone)}`}><path className="draws" pathLength={1} d={`M${a} ${top(i)}Q${a} ${y} ${m} ${y}Q${b} ${y} ${b} ${top(j)}`} fill="none" /><g className="badge"><rect x={m - half} y={y - 10} width={half * 2} height="20" rx="10" /><text x={m} y={y + 1}>{s}</text></g></g>
    })}
  </svg>
}

/** Boxes that numbers fall into, one column each. */
const Boxes = ({ p }: { p: Extract<Panel, { k: 'boxes' }> }) => <div className="boxes" style={{ '--n': p.v.length, '--deep': Math.max(3, ...p.v.map(b => b.length)) } as React.CSSProperties}>
  {p.v.map((b, i) => <div key={i} className={`box ${p.on === i ? cls(p.tone ?? 'a') : ''}`}><div>{b.map((x, k) => <span key={`${k}-${x}`} className="drop">{x}</span>)}</div><small>{p.names[i]}</small></div>)}
</div>

function Intervals({ p }: { p: Extract<Panel, { k: 'iv' }> }) {
  const lo = Math.min(...p.v.map(x => x[0])), hi = Math.max(...p.v.map(x => x[1])), u = 380 / (hi - lo), X = (v: number) => 20 + (v - lo) * u, H = p.v.length * 32 + 34
  return <svg className="draw" viewBox={`0 0 420 ${H}`} style={{ maxWidth: 520 }}>
    {p.v.map(([a, b], i) => <motion.g key={`${a}-${b}`} className={`bar ${cls(p.hl?.[i])}`} initial={false} animate={{ y: i * 32 }} transition={spring}><rect x={X(a)} y="8" width={(b - a) * u} height="22" rx="8" /><text x={X((a + b) / 2)} y="20">{a} – {b}</text></motion.g>)}
    <line className="edge" x1="12" x2="408" y1={H - 20} y2={H - 20} />
    {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(v => hi - lo < 8 || v % 2 === 0 || v === lo).map(v => <text key={v} className="ptr" x={X(v)} y={H - 7}>{v}</text>)}
    {p.at != null && <motion.line className="limit" initial={false} animate={{ x1: X(p.at), x2: X(p.at) }} y1="0" y2={H - 20} transition={spring} />}
  </svg>
}

const tileTone: Tone[] = ['a', 'o', 'g', 'b', 'r']
const Tiles = ({ p }: { p: Extract<Panel, { k: 'tiles' }> }) => <div className="tiles">
  {p.boards.map((b, i) => <svg key={i} viewBox={`-2 -2 ${b[0].length * 30 + 4} 64`} style={{ width: b[0].length * 32 }}>
    {b.map((r, y) => [...r].map((c, x) => <g key={`${x}${y}`} className={`tile ${cls(tileTone[c.charCodeAt(0) - 65])}`}><rect x={x * 30} y={y * 30} width="30.5" height="30.5" />
      <path d={`${b[y - 1]?.[x] === c ? '' : `M${x * 30} ${y * 30}h30`}${b[y + 1]?.[x] === c ? '' : `M${x * 30} ${y * 30 + 30}h30`}${r[x - 1] === c ? '' : `M${x * 30} ${y * 30}v30`}${r[x + 1] === c ? '' : `M${x * 30 + 30} ${y * 30}v30`}`} /></g>))}
  </svg>)}
</div>

function View({ p, id, t }: { p: Panel; id: string; t?: Track }) {
  const label = 'label' in p ? p.label : undefined
  const body = p.k === 'arr' ? <Arr p={p} id={id} t={t} /> : p.k === 'stack' || p.k === 'queue' ? <Line p={p} /> : p.k === 'list' ? <List p={p} id={id} />
    : p.k === 'tree' ? <Tree p={p} t={t} /> : p.k === 'graph' ? <Graph p={p} /> : p.k === 'grid' ? <Grid p={p} /> : p.k === 'bars' ? <Bars p={p} id={id} t={t} />
      : p.k === 'boxes' ? <Boxes p={p} /> : p.k === 'iv' ? <Intervals p={p} /> : p.k === 'tiles' ? <Tiles p={p} />
        : p.k === 'map' ? <div className="kv">{p.v.length ? p.v.map(([k, v, tone]) => <div key={k} className={cls(tone)}><span>{k}</span><b key={v} className="val">{v}</b></div>) : <span className="none">empty</span>}</div>
          : <div className="vars">{Object.entries(p.v).map(([k, v]) => <div key={k}><span>{k}</span><b key={v} className="val">{v}</b></div>)}</div>
  return <figure className={`panel p-${p.k} ${p.k === 'tree' && Object.keys(p.v).length > 6 ? 'huge' : ''}`}>{label && <figcaption>{label}</figcaption>}{body}</figure>
}

/** What the playback buttons need. Works for any list of frames. */
export interface Playback<F> { frames: F[]; i: number; set: (i: number) => void; playing: boolean; play: (b: boolean) => void; replay: () => void; speed: number; setSpeed: (n: number) => void }
export interface Player extends Playback<Frame> { tracks: Track[][]; input?: number[] }

/** Steps through frames, and waits longer on longer notes. Starts over when the frames change. */
export function usePlayback<F extends { note: string }>(frames: F[], auto: boolean, base = 900, perLetter = 16): Playback<F> {
  const [i, set] = useState(0), [playing, play] = useState(auto), [speed, setSpeed] = useState(1)
  const calm = useRef(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => { set(0); play(auto && !calm.current) }, [frames])
  useEffect(() => {
    if (!playing) return
    if (i >= frames.length - 1) { play(false); return }
    const t = setTimeout(() => set(i + 1), (base + perLetter * frames[i].note.length) / speed)
    return () => clearTimeout(t)
  }, [playing, i, speed, frames])
  return { frames, i: Math.min(i, frames.length - 1), set, playing, play, replay: () => { set(0); play(true) }, speed, setSpeed }
}

/** `input` replaces the example numbers. Only the sorts can use it. */
export function usePlayer(id: number, auto = false, input?: number[]): Player {
  const frames = useMemo(() => trace(id, input).frames, [id, input]), tracks = useMemo(() => follow(frames), [frames])
  return { ...usePlayback(frames, auto || !!input), tracks, input }
}

/** A short party on the last frame. The pieces are placed by index, so nothing here is random. */
export const Confetti = () => <div className="confetti" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--d': `${(i % 6) * 70}ms`, '--r': `${(i * 83) % 360}deg`, '--h': ['#A58BFF', '#6DB8FF', '#6FD9A4', '#FFB057', '#FF8FB5'][i % 5] } as React.CSSProperties} />)}</div>

const Ico = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" className="ico" aria-hidden="true"><path d={d} /></svg>

/** The position slider and the buttons under every animation. */
export function Controls({ pl }: { pl: Playback<unknown> }) {
  const last = pl.i === pl.frames.length - 1, move = (d: number) => { pl.play(false); pl.set(Math.max(0, Math.min(pl.frames.length - 1, pl.i + d))) }
  return <>
    <div className="track"><input type="range" aria-label="Animation position" min={0} max={pl.frames.length - 1} value={pl.i} onChange={e => { pl.play(false); pl.set(+e.target.value) }} style={{ '--f': `${100 * pl.i / (pl.frames.length - 1)}%` } as React.CSSProperties} /></div>
    <div className="controls">
      <button onClick={() => move(-1)} disabled={pl.i === 0}><Ico d="M15 5l-7 7 7 7" />Previous</button>
      {pl.playing ? <button className="main" onClick={() => pl.play(false)}><Ico d="M8 5v14M16 5v14" />Pause</button>
        : last ? <button className="main" onClick={pl.replay}><Ico d="M4 12a8 8 0 1 0 3-6M4 4v4h4" />Replay</button>
          : <button className="main" onClick={() => pl.play(true)}><Ico d="M7 5l12 7-12 7Z" />Play</button>}
      <button onClick={() => move(1)} disabled={last}>Next<Ico d="M9 5l7 7-7 7" /></button>
      <span className="grow" />
      <button onClick={pl.replay} disabled={last && !pl.playing}>Replay</button>
      <button onClick={() => { pl.play(false); pl.set(0) }}>Reset</button>
      <label>Speed<select value={pl.speed} onChange={e => pl.setSpeed(+e.target.value)}>{[.5, 1, 1.5, 2, 3].map(s => <option key={s} value={s}>{s}×</option>)}</select></label>
    </div>
  </>
}

export function Stage({ q, pl }: { q: Problem; pl: Player }) {
  const f = pl.frames[pl.i], last = pl.i === pl.frames.length - 1
  // keep the tallest height seen, so the buttons do not jump between frames
  const scene = useRef<HTMLDivElement>(null), tall = useRef<{ id: Frame[] | null; h: number }>({ id: null, h: 0 })
  useLayoutEffect(() => { const el = scene.current; if (!el) return; if (tall.current.id !== pl.frames) { tall.current = { id: pl.frames, h: 0 }; el.style.minHeight = '' } if (el.offsetHeight > tall.current.h) { tall.current.h = el.offsetHeight; el.style.minHeight = `${el.offsetHeight}px` } })
  const run = useRef(0), was = useRef(pl.frames); if (was.current !== pl.frames) { was.current = pl.frames; run.current++ }
  const [want, given] = pl.input ? [JSON.stringify([...pl.input].sort((a, b) => a - b)), `nums = ${JSON.stringify(pl.input)}`] : [q.ex[1], q.ex[0]]
  return <div className={`stage ${last ? 'done' : ''}`}>
    <div className="given"><span>{pl.input ? 'Your numbers' : 'Example'}: {given}</span>{last && <b className="answer">Answer: {want}</b>}</div>
    <div className="scene" ref={scene} key={run.current}>{f.p.map((p, i) => <View key={`${p.k}${i}`} p={p} id={`${q.id}-${run.current}-${i}`} t={pl.tracks[pl.i][i]} />)}{last && <Confetti />}</div>
    <p className="stepNow"><b>{f.s}</b><span key={f.s}>{q.steps[f.s - 1]}</span></p>
    <p className="note" aria-live={pl.playing ? 'off' : 'polite'}><span key={pl.i}>{f.note}</span></p>
    <Controls pl={pl} />
  </div>
}
