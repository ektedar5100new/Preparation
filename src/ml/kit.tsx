import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { Controls, type Playback } from '../components/Stage'
import { clamp, type XY } from './math'

/* ---------- colours ---------- */
type RGB = [number, number, number]
/** One colour per group, checked for colour-blind readers on both backgrounds. Every group also has its own shape. */
export const hues: Record<'light' | 'dark', RGB[]> = {
  light: [[100, 64, 220], [217, 115, 13], [14, 154, 167], [194, 55, 111], [47, 127, 214], [122, 115, 153]],
  dark: [[143, 115, 245], [217, 130, 15], [30, 158, 138], [226, 98, 146], [78, 148, 230], [160, 152, 192]],
}
const watch = (f: () => void) => { const o = new MutationObserver(f); o.observe(document.body, { attributeFilter: ['data-mode'] }); return () => o.disconnect() }
export const useDark = () => useSyncExternalStore(watch, () => document.body.dataset.mode === 'dark')
const mix = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB
const empty = (dark: boolean): RGB => dark ? [36, 28, 70] : [255, 255, 255], quiet = (dark: boolean): RGB => dark ? [62, 52, 100] : [238, 235, 246]
/** Below zero turns purple, zero is grey, above zero turns orange. v goes from −1 to 1. */
export const signed = (v: number, dark: boolean): RGB => mix(quiet(dark), hues[dark ? 'dark' : 'light'][v < 0 ? 0 : 1], clamp(Math.abs(v), 0, 1))
/** From empty to full in one colour. v goes from 0 to 1. */
export const shade = (v: number, dark: boolean, c = 1): RGB => mix(quiet(dark), hues[dark ? 'dark' : 'light'][c], clamp(v, 0, 1))
export const inked = (v: number, dark: boolean): RGB => mix(quiet(dark), dark ? [243, 239, 255] : [34, 26, 75], clamp(v, 0, 1))
export const css = (c: RGB) => `rgb(${c.join(' ')})`
/** Black or white, whichever is easier to read on this colour. */
export const onTop = (c: RGB) => c[0] * .299 + c[1] * .587 + c[2] * .114 > 150 ? '#221A4B' : '#fff'

let sheet: HTMLCanvasElement | undefined
/** Paints a small picture, one pixel per value, and returns it as an address for an <image>. */
export function print(w: number, h: number, at: (x: number, y: number) => [number, number, number, number?]) {
  sheet ??= document.createElement('canvas'); sheet.width = w; sheet.height = h; const g = sheet.getContext('2d')!, d = g.createImageData(w, h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = at(x, y), k = (y * w + x) * 4; d.data[k] = c[0]; d.data[k + 1] = c[1]; d.data[k + 2] = c[2]; d.data[k + 3] = c[3] ?? 255 }
  g.putImageData(d, 0, 0); return sheet.toDataURL()
}

/* ---------- the square picture ---------- */
export const U = 40, X = (v: number) => 34 + v * U, Y = (v: number) => 410 - v * U
export const SHAPE = ['M-5.500 0a5.500 5.500 0 1 0 11 0a5.500 5.500 0 1 0-11 0Z', 'M-4.800-4.800H4.800V4.800H-4.800Z', 'M0-6.500L6.200 4.800H-6.200Z', 'M0-7L7 0 0 7-7 0Z', 'M-6-2.200H-2.200V-6H2.200V-2.200H6V2.200H2.200V6H-2.200V2.200H-6Z', 'M-5-3L0-6 5-3V3L0 6-5 3Z']
/** One example. The colour and the shape both say which group it belongs to. */
export const Dot = ({ x, y, c, s = 1, cls = '', title }: { x: number; y: number; c: number; s?: number; cls?: string; title?: string }) => <g className={`dotM k${c < 0 ? 'n' : c} ${cls}`} style={{ transform: `translate(${X(x)}px, ${Y(y)}px) scale(${s})` }}><path d={SHAPE[Math.max(0, c)]} />{title && <title>{title}</title>}</g>
export const Key = ({ items }: { items: [number | 'line' | 'dash', string][] }) => <ul className="keyM">{items.map(([c, t]) => <li key={t}>{typeof c === 'number' ? <svg viewBox="-8 -8 16 16" aria-hidden="true"><path className={`dotK k${c}`} d={SHAPE[c]} /></svg> : <svg viewBox="-8 -8 16 16" aria-hidden="true"><path className={`lineK ${c}`} d="M-8 0H8" /></svg>}{t}</li>)}</ul>

/** The plane from 0 to 10 with named sides. With `pick`, a click, a drag or the arrow keys move something on it. */
export function Plane({ x = '', y = '', label, children, pick, at, axes = true }: { x?: string; y?: string; label: string; children: ReactNode; pick?: (x: number, y: number, first: boolean) => void; at?: { x: number; y: number }; axes?: boolean }) {
  const svg = useRef<SVGSVGElement>(null), down = useRef(false)
  const send = (e: React.PointerEvent, first: boolean) => { const m = svg.current!.getScreenCTM()!, p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); pick!(clamp((p.x - 34) / U, 0, 10), clamp((410 - p.y) / U, 0, 10), first) }
  return <svg ref={svg} viewBox="0 0 444 442" className={`plane ${pick ? 'live' : ''}`} role={pick ? 'application' : 'img'} aria-label={label} tabIndex={pick && at ? 0 : undefined}
    onPointerDown={pick && (e => { down.current = e.pointerType !== 'touch' || !!(e.target as Element).closest('.grab'); if (down.current) e.currentTarget.setPointerCapture(e.pointerId); send(e, true) })} onPointerMove={pick && (e => { if (down.current) send(e, false) })} onPointerUp={() => { down.current = false }} onPointerCancel={() => { down.current = false }}
    onKeyDown={pick && at && (e => { const d = ({ ArrowLeft: [-.25, 0], ArrowRight: [.25, 0], ArrowUp: [0, .25], ArrowDown: [0, -.25] } as Record<string, XY>)[e.key]; if (d) { e.preventDefault(); pick(clamp(at.x + d[0], 0, 10), clamp(at.y + d[1], 0, 10), true) } })}>
    <rect className="paper" x={X(0)} y={Y(10)} width={10 * U} height={10 * U} rx="6" />
    {axes && <g className="gridM">{[2, 4, 6, 8].map(v => <path key={v} d={`M${X(v)} ${Y(0)}V${Y(10)}M${X(0)} ${Y(v)}H${X(10)}`} />)}</g>}
    {children}
    {x && <text className="axM" x={X(5)} y="430">{x}</text>}{y && <text className="axM" transform={`translate(18 ${Y(5)}) rotate(-90)`}>{y}</text>}</svg>
}
/** Colours the plane: `at` gives the group, or a number between 0 and 1 for "how sure". */
export function Areas({ at, n = 50, sure, dep, soft = .24 }: { at: (x: number, y: number) => number; n?: number; sure?: boolean; dep: unknown[]; soft?: number }) {
  const dark = useDark()
  const href = useMemo(() => { const H = hues[dark ? 'dark' : 'light'], k = dark ? soft * 1.5 : soft; return print(n, n, (i, j) => { const v = at((i + .5) * 10 / n, 10 - (j + .5) * 10 / n); return sure ? [...H[v > .5 ? 1 : 0], Math.round(Math.abs(v - .5) * 2 * 255 * k * 1.7)] : v < 0 ? [0, 0, 0, 0] : [...H[v], 255 * k] }) }, [dark, n, ...dep])
  return <image href={href} x={X(0)} y={Y(10)} width={10 * U} height={10 * U} preserveAspectRatio="none" />
}
export const path = (pts: XY[]) => pts.length ? 'M' + pts.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L') : ''
/** Follows a formula, and leaves a gap where the line is outside the picture. */
export function curve(f: (x: number) => number, a = 0, b = 10, n = 100) { let d = '', on = false; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); if (y < -.2 || y > 10.2 || Number.isNaN(y)) { on = false; continue } d += `${on ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; on = true } return d }

/* ---------- controls ---------- */
export function Slide({ label, value, min, max, step = 1, set, show }: { label: string; value: number; min: number; max: number; step?: number; set: (v: number) => void; show?: string }) {
  const id = useId(); return <div className="slideM"><label htmlFor={id}>{label}<b>{show ?? value}</b></label><input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={e => set(+e.target.value)} style={{ '--f': `${100 * (value - min) / (max - min)}%` } as CSSProperties} /></div>
}
export const Pick = <T extends string | number>({ label, value, set, items }: { label: string; value: T; set: (v: T) => void; items: (readonly [T, string])[] }) => <div className="pickM"><span>{label}</span><div className="seg" role="group" aria-label={label}>{items.map(([v, t]) => <button key={v} aria-pressed={v === value} onClick={() => set(v)}>{t}</button>)}</div></div>
export const Check = ({ label, on, set }: { label: string; on: boolean; set: (b: boolean) => void }) => <label className="checkM"><input type="checkbox" checked={on} onChange={e => set(e.target.checked)} />{label}</label>

/* ---------- numbers and small charts ---------- */
export const pct = (v: number) => `${Math.round(v * 100)}%`
export const n1 = (v: number) => v.toFixed(1).replace('-', '−'), n2 = (v: number) => v.toFixed(2).replace('-', '−')
export const Nums = ({ items }: { items: [string, ReactNode, string?][] }) => <dl className="numsM">{items.map(([a, b, c]) => <div key={a}><dt>{a}</dt><dd>{b}</dd>{c && <p>{c}</p>}</div>)}</dl>
export const Bars = ({ items, label }: { items: { t: string; v: number; show: string; c?: number; on?: boolean }[]; label?: string }) => <div className="barsM">{label && <h4>{label}</h4>}{items.map(b => <div key={b.t} className={b.on ? 'on' : ''}><span>{b.t}</span><i><u className={`kb${b.c ?? 0}`} style={{ width: `${clamp(b.v, 0, 1) * 100}%` }} /></i><b>{b.show}</b></div>)}</div>

export interface Trail { t: string; v: number[]; c: number | 'ink'; dash?: boolean }
/** A small line chart with one scale. Move over it to read the numbers. */
export function Lines({ rows, xs, label, x, top, bottom = 0, mark, h = 150, show = n2, xshow = String }: { rows: Trail[]; xs?: number[]; label: string; x: string; top?: number; bottom?: number; mark?: number; h?: number; show?: (v: number) => string; xshow?: (v: number) => string }) {
  const n = Math.max(2, ...rows.map(r => r.v.length)), hi = top ?? (Math.max(1e-9, ...rows.flatMap(r => r.v)) * 1.08), [hover, set] = useState<number | null>(null), at = hover ?? mark, L = 38, W = 400, sx = (i: number) => L + i * (W - L - 12) / (n - 1), sy = (v: number) => h - 26 - (clamp(v, bottom, hi) - bottom) / (hi - bottom) * (h - 38)
  const real = (i: number) => xs ? xs[i] : i
  return <figure className="linesM"><figcaption>{label}</figcaption>{rows.length > 1 && <ul className="keyM">{rows.map(r => <li key={r.t}><svg viewBox="-8 -8 16 16" aria-hidden="true"><path className={`lineK s${r.c} ${r.dash ? 'dash' : ''}`} d="M-8 0H8" /></svg>{r.t}</li>)}</ul>}
    <svg viewBox={`0 0 ${W} ${h}`} role="img" aria-label={`${label}. ${rows.map(r => `${r.t}: ${show(r.v.at(-1) ?? 0)} at the end`).join('. ')}`} onPointerMove={e => { const b = e.currentTarget.getBoundingClientRect(); set(clamp(Math.round(((e.clientX - b.left) / b.width * W - L) / (W - L - 12) * (n - 1)), 0, n - 1)) }} onPointerLeave={() => set(null)}>
      <g className="gridM">{[0, .5, 1].map(f => <path key={f} d={`M${L} ${sy(bottom + f * (hi - bottom))}H${W - 12}`} />)}</g>{[0, 1].map(f => <text key={f} className="tickM" x={L - 6} y={sy(bottom + f * (hi - bottom))}>{show(bottom + f * (hi - bottom))}</text>)}
      {at !== undefined && at < n && <path className="hairM" d={`M${sx(at)} ${sy(hi)}V${sy(bottom)}`} />}
      {rows.map(r => <path key={r.t} className={`trail s${r.c} ${r.dash ? 'dash' : ''}`} d={r.v.length ? 'M' + r.v.map((v, i) => `${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join('L') : ''} />)}
      {at !== undefined && rows.map(r => r.v[at] !== undefined && <circle key={r.t} className={`spotM s${r.c}`} cx={sx(at)} cy={sy(r.v[at])} r="4.500" />)}
      <text className="axM" x={(L + W - 12) / 2} y={h - 7}>{x}</text></svg>
    <p className="readM">{at !== undefined && at < n ? <>{x} {xshow(real(at))}: {rows.filter(r => r.v[at] !== undefined).map(r => rows.length > 1 ? `${r.t.toLowerCase()} ${show(r.v[at])}` : show(r.v[at])).join(', ')}</> : ' '}</p></figure>
}

/** A grid of numbers as coloured squares. */
export function Cells({ g, size, col, nums, hot, upto, onHover, label }: { g: number[][]; size: number; col: (v: number) => RGB; nums?: (v: number) => string; hot?: (x: number, y: number) => boolean; /** Squares after this one are still waiting. */ upto?: number; onHover?: (x: number, y: number) => void; label: string }) {
  return <svg viewBox={`-2 -2 ${g[0].length * size + 4} ${g.length * size + 4}`} className={`cellsM ${onHover ? 'live' : ''}`} role="img" aria-label={label}>{g.map((r, y) => r.map((v, x) => { const c = col(v); return <g key={`${x}-${y}`} opacity={upto !== undefined && y * r.length + x > upto ? .12 : 1} onPointerEnter={onHover && (() => onHover(x, y))} onPointerDown={onHover && (() => onHover(x, y))}><rect x={x * size + .75} y={y * size + .75} width={size - 1.500} height={size - 1.500} rx={Math.min(4, size / 7)} fill={css(c)} />{nums && <text x={x * size + size / 2} y={y * size + size / 2 + 1} fill={onTop(c)} style={{ fontSize: size * .4 }}>{nums(v)}</text>}</g> }))}
    {hot && g.map((r, y) => r.map((_, x) => hot(x, y) && <rect key={`h${x}-${y}`} className="hotM" x={x * size + .75} y={y * size + .75} width={size - 1.500} height={size - 1.500} rx={Math.min(4, size / 7)} />))}</svg>
}

/* ---------- the frame around every picture ---------- */
export const Lab = ({ title, tag, children, foot, wide }: { title: string; tag?: ReactNode; children: ReactNode; foot?: ReactNode; wide?: boolean }) => <div className="stage labM"><div className="given"><span>{title}</span>{tag && <b className="answer">{tag}</b>}</div><div className={`labBody ${wide ? 'wide' : ''}`}>{children}</div>{foot}</div>
/** The line of text and the buttons for pictures that move step by step. */
export const Player = <F extends { note: string }>({ pl }: { pl: Playback<F> }) => <><p className="note" aria-live={pl.playing ? 'off' : 'polite'}><span key={pl.i}>{pl.frames[pl.i].note}</span></p><Controls pl={pl} /></>
export const Say = ({ children }: { children: ReactNode }) => <p className="sayM" aria-live="polite">{children}</p>

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** Calls `f` about `fps` times per second while `on` is true. `f` returns true when the work is finished. */
export function useLoop(on: boolean, f: () => boolean | void, stop: () => void, fps = 30) {
  const now = useRef({ f, stop }); now.current = { f, stop }
  useEffect(() => { if (!on) return; let raf = 0, last = 0; const t = (ms: number) => { if (ms - last >= 1000 / fps - 2) { last = ms; if (now.current.f()) { now.current.stop(); return } } raf = requestAnimationFrame(t) }; raf = requestAnimationFrame(t); return () => cancelAnimationFrame(raf) }, [on, fps])
}
export const Run = ({ on, set, start = 'Start learning', done, again, reset, children }: { on: boolean; set: (b: boolean) => void; start?: string; done?: boolean; again?: () => void; reset: () => void; children?: ReactNode }) => <div className="controls"><button className="main" onClick={() => done && again ? again() : set(!on)}>{on ? 'Pause' : done && again ? 'Again' : start}</button>{children}<button onClick={reset}>Reset</button></div>
