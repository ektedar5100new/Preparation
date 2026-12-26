import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, type ReactNode } from 'react'
import { Confetti, Controls, usePlayback, type Playback } from '../components/Stage'
import { H, W, fit, packW, type Icon, type Item, type NodeI, type PackI, type Shot, type Tone } from './scene'

const soft = { type: 'spring', stiffness: 170, damping: 24 } as const
const cls = (t?: Tone) => t ? `t-${t}` : ''

/** Every character shows how it feels: happy when it works, asleep when it is off, sad when it breaks. */
const Face = ({ x = 0, y = 0, tone, s = 1 }: { x?: number; y?: number; tone?: Tone; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`} className="face">
  {tone === 'x' ? <path d="M-9 0q3 3 6 0M3 0q3 3 6 0" /> : tone === 'r' ? <path d="M-8.500 -2.500l5 5M-3.500 -2.500l-5 5M3.500 -2.500l5 5M8.500 -2.500l-5 5" /> : <g className="eyes"><circle cx="-6" r="2.300" /><circle cx="6" r="2.300" /></g>}
  {tone === 'r' ? <path d="M-5 10q5 -6 10 0" /> : tone === 'x' ? null : tone === 'g' ? <path className="grin" d="M-5 5h10q-5 8 -10 0Z" /> : tone === 'o' ? <circle cy="8" r="2.600" /> : <path d="M-4 6q4 4 8 0" />}
</g>

const icons: Record<Icon, (t?: Tone) => ReactNode> = {
  user: t => <><path className="f-b" d="M-20 25q2 -19 20 -19t20 19Z" /><circle className="f-y" cy="-6" r="15" /><Face y={-7} tone={t} /></>,
  phone: t => <><rect className="f-p" x="-15" y="-25" width="30" height="50" rx="6" /><rect className="f-w" x="-11" y="-19" width="22" height="34" rx="2" /><path d="M-3 20h6" /><Face y={-4} tone={t} s={.85} /></>,
  server: t => <><rect className="f-p" x="-22" y="-24" width="44" height="48" rx="7" /><path d="M-22 9H22" /><circle className="f-g" cx="-13" cy="16.500" r="2.500" /><path d="M-4 16.500h17" /><Face y={-9} tone={t} /></>,
  db: t => <><path className="f-b" d="M-20 -15v30c0 11 40 11 40 0v-30" /><ellipse className="f-w" cy="-15" rx="20" ry="8" /><Face y={4} tone={t} /></>,
  cache: t => <><rect className="f-o" x="-22" y="-20" width="44" height="42" rx="10" /><path className="f-y" d="M4 -28l-11 13h8l-3 9 12 -13h-8Z" /><Face y={6} tone={t} /></>,
  lb: t => <><path className="f-t" d="M0 -25L25 0L0 25L-25 0Z" /><Face y={-3} tone={t} /></>,
  cloud: t => <><path className="f-t" d="M-15 18q-12 0 -11 -11q1 -9 10 -9q2 -16 17 -15q13 0 15 14q11 0 11 10q0 11 -12 11Z" /><Face y={3} tone={t} /></>,
  book: t => <><path className="f-k" d="M-20 -23H18V24H-20Z" /><path className="f-w" d="M-14 17H18v7H-20v-3q0 -4 6 -4Z" /><Face x={1} y={-6} tone={t} /></>,
  queue: t => <><rect className="f-y" x="-25" y="-17" width="50" height="34" rx="17" /><path d="M-13 -17v34M13 -17v34" opacity=".3" /><Face y={-2} tone={t} /></>,
  worker: t => <><path className="f-o" d="M-21 25q2 -18 21 -18t21 18Z" /><circle className="f-w" cy="-3" r="14" /><path className="f-y" d="M-18 -9q1 -16 18 -16t18 16Z" /><Face y={-1} tone={t} s={.85} /></>,
  bell: t => <><path className="f-y" d="M-21 14q6 -6 6 -17q0 -19 15 -19t15 19q0 11 6 17Z" /><path className="f-o" d="M-5 15q5 11 10 0Z" /><Face y={-3} tone={t} s={.9} /></>,
  lock: t => <><path d="M-11 -5v-8q0 -11 11 -11t11 11v8" /><rect className="f-y" x="-19" y="-6" width="38" height="30" rx="7" /><Face y={6} tone={t} /></>,
  cpu: t => <><path d="M-10 -26v52M0 -26v52M10 -26v52M-26 -10h52M-26 0h52M-26 10h52" /><rect className="f-g" x="-19" y="-19" width="38" height="38" rx="6" /><Face y={-3} tone={t} /></>,
  disk: t => <><rect className="f-d" x="-23" y="-23" width="46" height="46" rx="7" /><circle className="f-w" cy="0" r="18" /><circle className="f-d" cy="0" r="3" /><Face y={-4} tone={t} s={.8} /></>,
  proc: t => <><rect className="f-k" x="-23" y="-22" width="46" height="44" rx="14" /><Face y={-3} tone={t} /></>,
  thread: t => <><path className="f-t" d="M-14 -20H14V20H-14Z" /><path d="M-18 -21H18M-18 21H18M-14 -9H14M-14 13H14" /><Face y={0} tone={t} s={.75} /></>,
  car: t => <><path className="f-r" d="M-25 12v-9q1 -6 8 -7l5 -10q1 -3 4 -3H9q3 0 5 3l5 10q6 1 6 7v9Z" /><circle className="f-w" cx="-13" cy="13" r="6" /><circle className="f-w" cx="13" cy="13" r="6" /><Face y={-1} tone={t} s={.75} /></>,
  shop: t => <><path className="f-w" d="M-20 -6H20V24H-20Z" /><path className="f-r" d="M-22 -22H22L25 -7H-25Z" /><path d="M-8 -22l-2 15M8 -22l2 15" /><Face y={6} tone={t} /></>,
  bank: t => <><path className="f-w" d="M-20 -7H20V18H-20Z" /><path className="f-g" d="M-25 -7L0 -25L25 -7Z" /><path className="f-g" d="M-25 17H25V24H-25Z" /><Face y={3} tone={t} /></>,
  bike: t => <><circle className="f-w" cx="-15" cy="15" r="8" /><circle className="f-w" cx="15" cy="15" r="8" /><path d="M-15 15L-4 2H8L15 15M8 2l3 -10h5" /><rect className="f-r" x="-25" y="-13" width="17" height="15" rx="2" /><circle className="f-y" cx="0" cy="-13" r="11" /><Face y={-14} tone={t} s={.65} /></>,
  gate: t => <><rect className="f-b" x="-22" y="-16" width="20" height="40" rx="4" /><path className="f-y" d="M-4 -8L24 -21L26 -15L-3 -1Z" /><Face x={-12} y={-3} tone={t} s={.65} /></>,
  file: t => <><path className="f-w" d="M-17 -25H7L18 -14V25H-17Z" /><path className="f-d" d="M7 -25V-14H18Z" /><Face y={2} tone={t} /></>,
  bucket: t => <><path d="M-19 -12Q0 -36 19 -12" /><path className="f-b" d="M-22 -12H22L16 24H-16Z" /><Face y={3} tone={t} /></>,
  pin: t => <><path className="f-r" d="M0 26Q-20 4 -20 -8A20 18 0 0 1 20 -8Q20 4 0 26Z" /><Face y={-9} tone={t} s={.9} /></>,
}

const Node = ({ i }: { i: NodeI }) => <g className={`who ${cls(i.tone)}`}>
  <rect className="halo" x="-31" y="-31" width="62" height="62" rx="18" />
  <motion.g initial={false} animate={{ scale: i.z ?? 1 }} transition={soft}><g key={i.tone ?? 'n'} className="react">{icons[i.icon](i.tone)}</g></motion.g>
  {i.t && <text y={(i.z ?? 1) * 25 + 13} className="name">{i.t}</text>}{i.sub && <text key={i.sub} y={(i.z ?? 1) * 25 + 30} className="sub val">{i.sub}</text>}</g>

const Pack = ({ i }: { i: PackI }) => {
  const w = packW(i.t), n = i.path.length
  return <motion.g initial={{ x: i.path[0][0], y: i.path[0][1], opacity: n > 1 ? 1 : 0 }} animate={{ x: i.path.map(p => p[0]), y: i.path.map(p => p[1]), opacity: i.soak ? [1, 1, 0] : 1 }} exit={{ opacity: 0 }}
    transition={n > 1 ? { duration: Math.min(1.700, .65 * (n - 1)), delay: .08 + i.d * .22, ease: 'easeInOut', opacity: i.soak ? { duration: Math.min(1.700, .65 * (n - 1)) + .25, delay: .08 + i.d * .22, times: [0, .85, 1] } : { duration: .15 } } : { duration: .3 }}>
    <g className={`pack ${cls(i.tone)}`}><rect x={-w / 2} y="-11" width={w} height="22" rx="11" /><text key={i.t} className="val" y="1">{i.t}</text></g></motion.g>
}

function One({ i }: { i: Item }) {
  if (i.k === 'pack') return <Pack i={i} />
  if (i.k === 'line') return <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`wire ${cls(i.tone)} ${i.dash ? 'dash' : ''} ${i.flow ? 'flow' : ''}`}>
    <motion.line initial={false} animate={{ x1: i.p[0], y1: i.p[1], x2: i.p[2], y2: i.p[3] }} transition={soft} />
    {i.arrow && <motion.path d="M-9 -6L0 0L-9 6" initial={false} animate={{ x: i.p[2], y: i.p[3], rotate: Math.atan2(i.p[3] - i.p[1], i.p[2] - i.p[0]) * 180 / Math.PI }} style={{ originX: '100%', originY: '50%' }} transition={soft} />}
    {i.t && <text x={(i.p[0] + i.p[2]) / 2} y={(i.p[1] + i.p[3]) / 2 - 11}>{i.t}</text>}</motion.g>
  if (i.k === 'ring') return <motion.circle className="ringO" cx={i.x} cy={i.y} r={i.r} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
  const shape = i.k === 'node' ? <Node i={i} />
    : i.k === 'box' ? <g className={`block ${cls(i.tone)} ${i.dash ? 'dash' : ''}`}><motion.rect initial={false} animate={{ width: i.w, height: i.h }} transition={soft} rx={Math.min(9, i.h / 4)} />{i.t && <motion.g initial={false} animate={{ x: i.w / 2, y: i.h / 2 + 1 }} transition={soft}><text key={i.t} className="val" style={{ fontSize: fit(i) }}>{i.t}</text></motion.g>}{i.cap && <text className="cap3" x={i.w / 2} y="-10">{i.cap}</text>}</g>
      : i.k === 'bar' ? <g className={`gaugeB ${cls(i.tone)}`}><rect className="back" width={i.w} height="13" rx="6.500" /><motion.rect className="lvl" height="13" rx="6.500" initial={false} animate={{ width: Math.max(i.v * i.w, i.v ? 8 : 0) }} transition={{ duration: .6 }} />{i.t && <text key={i.t} className="val" x={i.w / 2} y="25">{i.t}</text>}</g>
        : <g className={`words ${cls(i.tone)}`}><text key={i.t} className="val" style={{ fontSize: i.fs ?? 15, textAnchor: i.at === 's' ? 'start' : i.at === 'e' ? 'end' : 'middle' }}>{i.t}</text></g>
  return <motion.g initial={{ x: i.x, y: i.y, opacity: 0 }} animate={{ x: i.x, y: i.y, opacity: 1 }} exit={{ opacity: 0 }} transition={{ ...soft, opacity: { duration: .25 } }}>{shape}</motion.g>
}

const layer = { ring: 0, box: 1, line: 2, bar: 3, node: 4, text: 5, pack: 6 }
export function Picture({ shot }: { shot: Shot }) {
  const items = useMemo(() => [...shot.items].sort((a, b) => layer[a.k] - layer[b.k]), [shot])
  return <svg className="play" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={shot.note}><AnimatePresence>{items.map(i => <One key={i.id} i={i} />)}</AnimatePresence></svg>
}

export const useShots = (shots: Shot[], auto = true) => usePlayback(shots, auto, 1500, 34)

/** The animation with its line of text, the current step, and the buttons. */
export function Theatre({ pl, steps, end, name }: { pl: Playback<Shot>; steps: string[]; end: string; name?: string }) {
  const f = pl.frames[pl.i], last = pl.i === pl.frames.length - 1
  return <div className={`stage theatre ${last ? 'done' : ''}`}>
    <div className="given"><span>{name ?? 'Watch it happen'}</span>{last && <b className="answer">{end}</b>}</div>
    <div className="scene"><Picture shot={f} />{last && <Confetti />}</div>
    <p className="stepNow"><b>{f.s}</b><span key={f.s}>{steps[f.s - 1]}</span></p>
    <p className="note" aria-live={pl.playing ? 'off' : 'polite'}><span key={pl.i}>{f.note}</span></p>
    <Controls pl={pl} /></div>
}
