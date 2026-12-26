/** A real convolutional network that reads one drawn digit. `scripts/train-cnn.mjs` trains it and writes digits.ts. */
import { gauss, softmax } from './math.ts'

export type Stroke = [number, number][]
export const SIDE = 20, F1 = 6, F2 = 12
/** c1: 6 filters of 5×5. c2: 12 filters of 6×3×3. d: 10 answers from 108 numbers. */
export interface Weights { c1: ArrayLike<number>; b1: ArrayLike<number>; c2: ArrayLike<number>; b2: ArrayLike<number>; d: ArrayLike<number>; bd: ArrayLike<number> }

/** Centres the drawing, makes it 14 pixels tall or wide, and paints it on 20×20 pixels. */
export function paint(strokes: Stroke[], thick = 2): Float32Array {
  const out = new Float32Array(SIDE * SIDE), all = strokes.flat(); if (!all.length) return out
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = 14 / Math.max(x1 - x0, y1 - y0, 1e-6)
  const put = (p: [number, number]): [number, number] => [(p[0] - (x0 + x1) / 2) * k + SIDE / 2, (p[1] - (y0 + y1) / 2) * k + SIDE / 2]
  for (const s of strokes) for (let i = 0; i < Math.max(1, s.length - 1); i++) {
    const [ax, ay] = put(s[i]), [bx, by] = put(s[Math.min(i + 1, s.length - 1)]), dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, pad = thick / 2 + 1
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - pad)); y < Math.min(SIDE, Math.max(ay, by) + pad); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - pad)); x < Math.min(SIDE, Math.max(ax, bx) + pad); x++) {
      const px = x + .5, py = y + .5, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0, v = Math.min(1, Math.max(0, thick / 2 + .5 - Math.hypot(px - ax - t * dx, py - ay - t * dy)))
      if (v > out[y * SIDE + x]) out[y * SIDE + x] = v
    }
  }
  return out
}

export function read(w: Weights, img: ArrayLike<number>) {
  const c1 = new Float32Array(F1 * 256), p1 = new Float32Array(F1 * 64), c2 = new Float32Array(F2 * 36), p2 = new Float32Array(F2 * 9), z = Array(10).fill(0) as number[]
  for (let f = 0; f < F1; f++) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { let s = w.b1[f]; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) s += w.c1[f * 25 + j * 5 + i] * img[(y + j) * SIDE + x + i]; c1[f * 256 + y * 16 + x] = s > 0 ? s : 0 }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const o = f * 256 + y * 32 + x * 2; p1[f * 64 + y * 8 + x] = Math.max(c1[o], c1[o + 1], c1[o + 16], c1[o + 17]) }
  }
  for (let f = 0; f < F2; f++) {
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { let s = w.b2[f]; for (let c = 0; c < F1; c++) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += w.c2[f * 54 + c * 9 + j * 3 + i] * p1[c * 64 + (y + j) * 8 + x + i]; c2[f * 36 + y * 6 + x] = s > 0 ? s : 0 }
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const o = f * 36 + y * 12 + x * 2; p2[f * 9 + y * 3 + x] = Math.max(c2[o], c2[o + 1], c2[o + 6], c2[o + 7]) }
  }
  for (let o = 0; o < 10; o++) { let s = w.bd[o]; for (let i = 0; i < 108; i++) s += w.d[o * 108 + i] * p2[i]; z[o] = s }
  return { c1, p1, c2, p2, z, prob: softmax(z) }
}

/* ---------- digits drawn by a program, to learn from ---------- */
const arc = (cx: number, cy: number, rx: number, ry: number, a: number, b: number): Stroke => Array.from({ length: 19 }, (_, i) => { const t = (a + (b - a) * i / 18) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)] })
const shapes: ((e: number) => Stroke[])[][] = [
  [e => [arc(.5, .5, .36, .5, -90 + e * 20, 270 + e * 30)], e => [arc(.5, .5, .46, .5, -70, 290 + e * 20)]],
  [() => [[[.5, 0], [.5, 1]]], () => [[[.28, .24], [.52, 0], [.52, 1]]], () => [[[.3, .2], [.52, 0], [.52, 1]], [[.25, 1], [.8, 1]]], () => [[[.6, 0], [.42, 1]]]],
  [e => [[...arc(.48, .29, .35, .29, -165, 35), [.15, 1], [.88, 1 - e * .06]]], e => [[...arc(.48, .29, .36, .29, -150, 50), [.3, .85], [.17, .95], [.2, .82], [.35, .84], [.6, .98], [.9, .92 + e * .05]]], () => [[[.12, .12], [.45, 0], [.82, .1], [.8, .4], [.12, 1], [.9, 1]]]],
  [e => [[...arc(.42, .26, .34, .26, -150, 85), ...arc(.42, .74, .4, .26, -85, 150 + e * 15)]], e => [[[.14, 0], [.8, 0], [.42, .4], ...arc(.42, .7, .38, .3, -80, 150 + e * 10)]], () => [[...arc(.4, .25, .4, .24, -140, 60), [.35, .48], ...arc(.38, .74, .44, .26, -60, 140)]]],
  [e => [[[.28, 0], [.12, .58 + e * .04], [.92, .58]], [[.66, .18], [.64, 1]]], e => [[[.68, 1], [.68, 0], [.08, .66 + e * .04], [.96, .66]]], () => [[[.2, .02], [.16, .52], [.8, .5]], [[.82, 0], [.78, 1]]], () => [[[.6, 0], [.08, .7], [.95, .7]], [[.68, .4], [.68, 1]]]],
  [e => [[[.82, 0], [.26, .02], [.2, .44], ...arc(.45, .69, .37, .31, -125, 145 + e * 15)]], () => [[[.26, .02], [.2, .46], ...arc(.45, .7, .38, .3, -120, 150)], [[.26, .02], [.86, 0]]], () => [[[.85, .02], [.2, 0], [.18, .4], [.55, .4], [.82, .55], [.8, .85], [.5, 1], [.12, .95]]]],
  [e => [[[.72 + e * .08, 0], [.42, .18], [.2, .46], [.14, .7], ...arc(.48, .71, .34, .29, 180, -175)]], () => [[[.4, 0], [.22, .35], [.15, .7], ...arc(.5, .72, .35, .28, 180, 540)]], () => [[[.75, .06], [.5, 0], [.25, .2], [.13, .6], ...arc(.46, .7, .33, .3, 180, 530)]]],
  [e => [[[.1, 0], [.9, 0], [.4 + e * .1, 1]]], () => [[[.1, 0], [.9, 0], [.45, 1]], [[.3, .5], [.82, .5]]], () => [[[.12, .16], [.12, 0], [.9, .02], [.6, .45], [.42, 1]]]],
  [e => [arc(.5, .24, .28 + e * .03, .24, 0, 360), arc(.5, .74, .36, .26, 0, 360)], () => [Array.from({ length: 41 }, (_, i): [number, number] => { const t = i / 40 * 6.283; return [.5 + .38 * Math.sin(2 * t), .5 - .5 * Math.cos(t)] })], () => [[...arc(.5, .24, .3, .24, -20, -250), ...arc(.5, .74, .37, .26, -70, 250), [.72, .32]]]],
  [e => [arc(.48, .3, .34, .3, 0, 360), [[.82, .28], [.8, .62], [.68 + e * .06, 1]]], () => [arc(.46, .29, .33, .29, 10, 365), [[.8, .04], [.8, 1]]], () => [[...arc(.47, .3, .33, .3, -15, -340), [.8, .3], [.78, .75], [.6, .98], [.25, .95]]]],
]
/** One wobbly digit. No two are the same. */
export function scribble(d: number, r: () => number, mess = 1): Stroke[] {
  const kinds = shapes[d], s = kinds[Math.floor(r() * kinds.length)](r() * 2 - 1), a = gauss(r) * .13 * mess, sh = gauss(r) * .16 * mess, wide = .62 + r() * .55, u = () => (r() - .5) * .13 * mess, [w1, w2, p1, p2] = [u(), u(), r() * 6.3, r() * 6.3]
  return s.map(q => { const ox = gauss(r) * .02 * mess, oy = gauss(r) * .02 * mess; return q.map(([x, y]): [number, number] => { let X = (x - .5) * wide, Y = y - .5; X += w1 * Math.sin(5 * Y + p1) + ox + gauss(r) * .008 * mess; Y += w2 * Math.sin(5 * X + p2) + oy + gauss(r) * .008 * mess; X += sh * Y; return [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a)] }) })
}
