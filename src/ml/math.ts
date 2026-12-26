/** The real algorithms behind the machine learning pictures. No React in here, so the check script can run them.
    Every flat picture uses the same square: x and y go from 0 to 10. */
export interface P { x: number; y: number; c: number }
export type XY = [number, number]

/** The same seed gives the same numbers, so a picture can be shown again. */
export const rng = (seed: number) => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const sum = (a: number[]) => a.reduce((s, x) => s + x, 0)
export const mean = (a: number[]) => a.length ? sum(a) / a.length : 0
export const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y)
export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z))
export const softmax = (z: number[], t = 1) => { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / t)), s = sum(e); return e.map(v => v / s) }
export const argmax = (a: ArrayLike<number>) => { let k = 0; for (let i = 1; i < a.length; i++) if (a[i] > a[k]) k = i; return k }

/* ---------- example data ---------- */
const inside = (v: number) => clamp(v, .25, 9.75)
const cloud = (r: () => number, x: number, y: number, s: number, n: number, c: number): P[] => Array.from({ length: n }, () => ({ x: inside(x + gauss(r) * s), y: inside(y + gauss(r) * s), c }))
export const sets = {
  /** Three fruit baskets, a little mixed at the edges. */
  fruit: (seed = 3) => { const r = rng(seed); return [...cloud(r, 3, 3.2, 1.15, 22, 0), ...cloud(r, 7.1, 3.6, 1.15, 22, 1), ...cloud(r, 5.1, 7.4, 1.1, 22, 2)] },
  two: (seed = 5, gap = 2.6, s = .95, n = 20) => { const r = rng(seed); return [...cloud(r, 5 - gap, 5 - gap * .75, s, n, 0), ...cloud(r, 5 + gap, 5 + gap * .75, s, n, 1)] },
  ring: (seed = 7, n = 70, noise = .32) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => { const c = i % 2, a = r() * 6.283, d = (c ? 3.6 : 1.15) + gauss(r) * noise * (c ? 1 : 1.5); return { x: inside(5 + Math.cos(a) * d), y: inside(5 + Math.sin(a) * d), c } }) },
  moons: (seed = 11, n = 110, noise = .2) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => { const c = i % 2, a = r() * Math.PI; return { x: inside((c ? 6.2 - Math.cos(a) * 2.6 : 3.8 + Math.cos(a) * 2.6) + gauss(r) * noise), y: inside((c ? 5.6 - Math.sin(a) * 2.9 : 4.4 + Math.sin(a) * 2.9) + gauss(r) * noise), c } }) },
  xor: (seed = 13, n = 120) => { const r = rng(seed); return Array.from({ length: n }, () => { let x = r() * 9 - 4.5, y = r() * 9 - 4.5; x += x > 0 ? .3 : -.3; y += y > 0 ? .3 : -.3; return { x: inside(x + 5), y: inside(y + 5), c: +(x * y > 0) } }) },
  spiral: (seed = 17, n = 130) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => { const c = i % 2, t = (i >> 1) / (n / 2), a = t * 1.45 * 6.283 + c * Math.PI; return { x: inside(5 + Math.sin(a) * (t * 4.3 + .25) + gauss(r) * .09), y: inside(5 + Math.cos(a) * (t * 4.3 + .25) + gauss(r) * .09), c } }) },
  /** Groups without a colour. The machine has to find them. */
  groups: (seed = 21) => { const r = rng(seed); return ([[2.2, 2.4], [7.6, 2.3], [2.7, 7.6], [7.4, 7.3]] as XY[]).flatMap(([x, y], c) => cloud(r, x, y, .85, 18, c)) },
  /** Days of weather: hot and humid days are bad for cricket, and so are very cold ones. */
  weather: (seed = 4, n = 80) => { const r = rng(seed); return Array.from({ length: n }, () => { const x = inside(r() * 10), y = inside(r() * 10), good = x > 3 && !(x > 6.4 && y > 4.6) && y < 8.2; return { x, y, c: +(r() < .04 ? !good : good) } }) },
  stretched: (seed = 9, n = 60, a = .62) => { const r = rng(seed); return Array.from({ length: n }, () => { const u = gauss(r) * 2.1, v = gauss(r) * .62; return { x: inside(5 + u * Math.cos(a) - v * Math.sin(a)), y: inside(5 + u * Math.sin(a) + v * Math.cos(a)), c: 0 } }) },
}

/* ---------- fitting a line ---------- */
export interface Line { m: number; b: number }
export const mse = (ps: { x: number; y: number }[], l: Line) => mean(ps.map(p => (p.y - l.m * p.x - l.b) ** 2))
export function bestLine(ps: { x: number; y: number }[]): Line {
  const mx = mean(ps.map(p => p.x)), my = mean(ps.map(p => p.y)), v = sum(ps.map(p => (p.x - mx) ** 2))
  const m = v ? sum(ps.map(p => (p.x - mx) * (p.y - my))) / v : 0; return { m, b: my - m * mx }
}
/** One small step downhill. The middle of the points is used as the pivot, which keeps the steps even. */
export function lineStep(ps: { x: number; y: number }[], l: Line, rate = .12): Line {
  const mx = mean(ps.map(p => p.x)), v = mean(ps.map(p => (p.x - mx) ** 2)) || 1, h = l.b + l.m * mx, e = ps.map(p => h + l.m * (p.x - mx) - p.y)
  const m = l.m - rate * mean(ps.map((p, i) => e[i] * (p.x - mx))) / v, h2 = h - rate * mean(e); return { m, b: h2 - m * mx }
}

/* ---------- walking downhill ---------- */
export interface Hill { name: string; f: (w: number) => number; d: (w: number) => number }
export const hills: Hill[] = [
  { name: 'One valley', f: w => .25 * (w - 6) ** 2 + .7, d: w => .5 * (w - 6) },
  { name: 'Two valleys', f: w => .026 * (w - 2) ** 2 * (w - 7.7) ** 2 - .33 * w + 3.6, d: w => .052 * (w - 2) * (w - 7.7) * (2 * w - 9.7) - .33 },
]
/** A long narrow valley seen from above, where the three walkers behave very differently. */
export const bowl = { f: (x: number, y: number) => .045 * (x - 7.4) ** 2 + .62 * (y - 5) ** 2, d: (x: number, y: number): XY => [.09 * (x - 7.4), 1.24 * (y - 5)] }
export type Walker = 'sgd' | 'momentum' | 'adam'
export function walk(kind: Walker, start: XY, rate: number, n = 70): XY[] {
  let [x, y] = start; const path: XY[] = [[x, y]]; let vx = 0, vy = 0, sx = 0, sy = 0
  for (let t = 1; t <= n; t++) {
    const [gx, gy] = bowl.d(x, y)
    if (kind === 'sgd') { x -= rate * gx; y -= rate * gy }
    else if (kind === 'momentum') { vx = .85 * vx + gx; vy = .85 * vy + gy; x -= rate * .35 * vx; y -= rate * .35 * vy }
    else { vx = .9 * vx + .1 * gx; vy = .9 * vy + .1 * gy; sx = .99 * sx + .01 * gx * gx; sy = .99 * sy + .01 * gy * gy; const a = rate * .35; x -= a * vx / (1 - .9 ** t) / (Math.sqrt(sx / (1 - .99 ** t)) + 1e-8); y -= a * vy / (1 - .9 ** t) / (Math.sqrt(sy / (1 - .99 ** t)) + 1e-8) }
    path.push([x, y])
  }
  return path
}

/* ---------- bias and variance ---------- */
/** Solves A x = b. */
export function solve(A: number[][], b: number[]): number[] {
  const n = b.length, M = A.map((r, i) => [...r, b[i]])
  for (let i = 0; i < n; i++) {
    let k = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[k][i])) k = j;[M[i], M[k]] = [M[k], M[i]]
    for (let j = i + 1; j < n; j++) { const f = M[j][i] / M[i][i]; for (let q = i; q <= n; q++) M[j][q] -= f * M[i][q] }
  }
  const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) x[i] = (M[i][n] - sum(M[i].slice(i + 1, n).map((v, q) => v * x[i + 1 + q]))) / M[i][i]
  return x
}
/** Chebyshev curves: they bend like powers of x, but the sums stay exact. */
const bend = (x: number, deg: number) => { const u = x / 5 - 1, T = [1, u]; for (let i = 2; i <= deg; i++) T.push(2 * u * T[i - 1] - T[i - 2]); return T.slice(0, deg + 1) }
export function polyfit(ps: { x: number; y: number }[], deg: number): (x: number) => number {
  const B = ps.map(p => bend(p.x, deg)), n = deg + 1
  const w = solve(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => sum(B.map(b => b[i] * b[j])) + (i === j ? 1e-7 : 0))), Array.from({ length: n }, (_, i) => sum(B.map((b, k) => b[i] * ps[k].y))))
  return x => sum(bend(x, deg).map((t, i) => t * w[i]))
}
export const truth = (x: number) => 5 + 2.6 * Math.sin(x * .72 - .4)
export const DEGREES = 9
export function study(noise: number, rounds = 40, points = 14) {
  const xs = Array.from({ length: 41 }, (_, i) => .5 + i * 9 / 40)
  const data = Array.from({ length: rounds }, (_, s) => { const r = rng(100 + s); return Array.from({ length: points }, (_, i) => { const x = .4 + 9.2 * (i + .5 + (r() - .5) * .8) / points; return { x, y: truth(x) + gauss(r) * noise } }) })
  const runs = Array.from({ length: DEGREES }, (_, i) => {
    const fits = data.map(d => polyfit(d, i + 1)), ys = xs.map(x => fits.map(f => f(x))), mid = ys.map(mean)
    const bias = mean(mid.map((m, k) => (m - truth(xs[k])) ** 2)), spread = mean(ys.map((v, k) => mean(v.map(y => (y - mid[k]) ** 2))))
    return { fits, mid, bias, spread, total: bias + spread + noise ** 2 }
  })
  return { xs, data, runs }
}

/* ---------- right and wrong answers ---------- */
export interface Case { s: number; yes: boolean }
export function people(yes: number, no: number, seed = 31): Case[] {
  const r = rng(seed), g = (m: number, s: number, y: boolean) => ({ s: Math.round(clamp(m + gauss(r) * s, 1, 99) / 2.5) * 2.5, yes: y })
  return [...Array.from({ length: no }, () => g(36, 14, false)), ...Array.from({ length: yes }, () => g(65, 13, true))]
}
export function tally(cs: Case[], cut: number) {
  const n = (y: boolean, up: boolean) => cs.filter(c => c.yes === y && (c.s >= cut) === up).length
  const tp = n(true, true), fn = n(true, false), fp = n(false, true), tn = n(false, false), div = (a: number, b: number) => b ? a / b : 0
  const precision = div(tp, tp + fp), recall = div(tp, tp + fn)
  return { tp, fn, fp, tn, accuracy: div(tp + tn, cs.length), precision, recall, f1: div(2 * precision * recall, precision + recall), fpr: div(fp, fp + tn) }
}
export function roc(cs: Case[]) {
  const pts = Array.from({ length: 101 }, (_, i) => { const t = tally(cs, 100 - i); return [t.fpr, t.recall] as XY }); pts.push([1, 1])
  let area = 0; for (let i = 1; i < pts.length; i++) area += (pts[i][0] - pts[i - 1][0]) * (pts[i][1] + pts[i - 1][1]) / 2
  return { pts, area }
}

/* ---------- nearest neighbours ---------- */
export type Metric = 'straight' | 'blocks'
export const far = (a: { x: number; y: number }, b: { x: number; y: number }, m: Metric) => m === 'straight' ? dist(a, b) : Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
export function knn(ps: P[], q: { x: number; y: number }, k: number, m: Metric = 'straight') {
  const near = ps.map((p, i) => ({ i, p, d: far(p, q, m) })).sort((a, b) => a.d - b.d).slice(0, k), votes = [0, 0, 0]
  near.forEach(n => votes[n.p.c]++)
  // on a tie, the group with the closest member wins
  const top = Math.max(...votes), c = near.find(n => votes[n.p.c] === top)?.p.c ?? 0
  return { near, votes, c }
}

/* ---------- logistic regression, one input ---------- */
export interface Logit { w: number; b: number }
export const logLoss = (ps: { x: number; c: number }[], l: Logit) => mean(ps.map(p => { const q = clamp(sigmoid(l.w * (p.x - 5) + l.b), 1e-6, 1 - 1e-6); return -(p.c ? Math.log(q) : Math.log(1 - q)) }))
export function logitStep(ps: { x: number; c: number }[], l: Logit, rate = .35): Logit {
  const e = ps.map(p => sigmoid(l.w * (p.x - 5) + l.b) - p.c); return { w: l.w - rate * mean(e.map((v, i) => v * (ps[i].x - 5))) * .5, b: l.b - rate * mean(e) }
}

/* ---------- support vector machine ---------- */
export type Kernel = (a: { x: number; y: number }, b: { x: number; y: number }) => number
export const flat: Kernel = (a, b) => (a.x - 5) * (b.x - 5) + (a.y - 5) * (b.y - 5)
export const round: Kernel = (a, b) => Math.exp(-.35 * ((a.x - b.x) ** 2 + (a.y - b.y) ** 2))
export function svm(ps: P[], C: number, kernel: Kernel = flat) {
  const n = ps.length, y = ps.map(p => p.c ? 1 : -1), a = Array(n).fill(0) as number[], K = ps.map(p => ps.map(q => kernel(p, q))), r = rng(2); let b = 0, calm = 0
  const f = (i: number) => { let s = b; for (let j = 0; j < n; j++) if (a[j]) s += a[j] * y[j] * K[i][j]; return s }
  for (let round = 0; round < 400 && calm < 12; round++) {
    let moved = 0
    for (let i = 0; i < n; i++) {
      const Ei = f(i) - y[i]; if (!((y[i] * Ei < -1e-4 && a[i] < C) || (y[i] * Ei > 1e-4 && a[i] > 0))) continue
      let j = Math.floor(r() * (n - 1)); if (j >= i) j++
      const Ej = f(j) - y[j], ai = a[i], aj = a[j], L = y[i] !== y[j] ? Math.max(0, aj - ai) : Math.max(0, ai + aj - C), H = y[i] !== y[j] ? Math.min(C, C + aj - ai) : Math.min(C, ai + aj), eta = 2 * K[i][j] - K[i][i] - K[j][j]
      if (L >= H || eta >= 0) continue
      a[j] = clamp(aj - y[j] * (Ei - Ej) / eta, L, H); if (Math.abs(a[j] - aj) < 1e-6) { a[j] = aj; continue }
      a[i] = ai + y[i] * y[j] * (aj - a[j])
      const b1 = b - Ei - y[i] * (a[i] - ai) * K[i][i] - y[j] * (a[j] - aj) * K[i][j], b2 = b - Ej - y[i] * (a[i] - ai) * K[i][j] - y[j] * (a[j] - aj) * K[j][j]
      b = a[i] > 0 && a[i] < C ? b1 : a[j] > 0 && a[j] < C ? b2 : (b1 + b2) / 2; moved++
    }
    calm = moved ? 0 : calm + 1
  }
  const w: XY = [sum(ps.map((p, i) => a[i] * y[i] * (p.x - 5))), sum(ps.map((p, i) => a[i] * y[i] * (p.y - 5)))]
  const at = (q: { x: number; y: number }) => { let s = b; for (let j = 0; j < n; j++) if (a[j] > 1e-6) s += a[j] * y[j] * kernel(ps[j], q); return s }
  return { a, b, w, at, held: ps.map((_, i) => i).filter(i => a[i] > 1e-4), margin: 2 / Math.hypot(...w) }
}

/* ---------- trees ---------- */
export interface Knot { id: number; depth: number; box: [number, number, number, number]; idx: number[]; n: XY; gini: number; c: number; f?: 'x' | 'y'; t?: number; l?: number; r?: number; gain?: number; up?: number }
export const gini = (a: number, b: number) => { const n = a + b; return n ? 1 - (a / n) ** 2 - (b / n) ** 2 : 0 }
/** Grows level by level. `pick` limits which question a random tree may ask. */
export function grow(ps: P[], idx: number[], maxDepth: number, leaf = 2, pick?: () => ('x' | 'y')[]): Knot[] {
  const make = (id: number, depth: number, box: Knot['box'], ix: number[], up?: number): Knot => { const b = ix.filter(i => ps[i].c === 1).length, a = ix.length - b; return { id, depth, box, idx: ix, n: [a, b], gini: gini(a, b), c: +(b > a), up } }
  const out = [make(0, 0, [0, 0, 10, 10], idx)]
  for (let k = 0; k < out.length; k++) {
    const t = out[k]; if (t.depth >= maxDepth || !t.gini) continue
    let best = { g: 1e-6, f: 'x' as 'x' | 'y', t: 0 }
    for (const f of pick?.() ?? ['x', 'y'] as const) {
      const s = [...t.idx].sort((i, j) => ps[i][f] - ps[j][f]); let a = 0, b = 0
      for (let i = 0; i < s.length - 1; i++) {
        ps[s[i]].c ? b++ : a++; const u = ps[s[i]][f], v = ps[s[i + 1]][f]; if (u === v || i + 1 < leaf || s.length - i - 1 < leaf) continue
        const g = t.gini - ((i + 1) * gini(a, b) + (s.length - i - 1) * gini(t.n[0] - a, t.n[1] - b)) / s.length
        if (g > best.g) best = { g, f, t: (u + v) / 2 }
      }
    }
    if (best.g <= 1e-6) continue
    const [x0, y0, x1, y1] = t.box; t.f = best.f; t.t = best.t; t.gain = best.g; t.l = out.length; t.r = out.length + 1
    out.push(make(t.l, t.depth + 1, best.f === 'x' ? [x0, y0, best.t, y1] : [x0, y0, x1, best.t], t.idx.filter(i => ps[i][best.f] < best.t), t.id), make(t.r, t.depth + 1, best.f === 'x' ? [best.t, y0, x1, y1] : [x0, best.t, x1, y1], t.idx.filter(i => ps[i][best.f] >= best.t), t.id))
  }
  return out
}
/** The questions a point meets on its way down. */
export function fall(tree: Knot[], q: { x: number; y: number }): number[] { const way = [0]; for (let k = tree[0]; k.f !== undefined;) { k = tree[q[k.f] < k.t! ? k.l! : k.r!]; way.push(k.id) } return way }
export const leafOf = (tree: Knot[], q: { x: number; y: number }) => tree[fall(tree, q).at(-1)!].c
export function forest(ps: P[], n: number, depth = 4, seed = 1) {
  return Array.from({ length: n }, (_, k) => { const r = rng(seed * 1000 + k), idx = ps.map(() => Math.floor(r() * ps.length)); return { idx, tree: grow(ps, idx, depth, 1, () => r() < .5 ? ['x'] : ['y']) } })
}

/* ---------- boosting ---------- */
export interface Stump { t: number; l: number; r: number }
export const stumpAt = (s: Stump, x: number) => x < s.t ? s.l : s.r
export function stump(xs: number[], ys: number[]): Stump {
  const o = xs.map((_, i) => i).sort((a, b) => xs[a] - xs[b]); let best = Infinity, out: Stump = { t: 0, l: 0, r: 0 }
  for (let i = 1; i < o.length; i++) { const L = mean(o.slice(0, i).map(k => ys[k])), R = mean(o.slice(i).map(k => ys[k])), e = sum(o.map((k, j) => (ys[k] - (j < i ? L : R)) ** 2)); if (e < best) { best = e; out = { t: (xs[o[i - 1]] + xs[o[i]]) / 2, l: L, r: R } } }
  return out
}
export function boost(ps: { x: number; y: number }[], rounds: number, rate: number) {
  const base = mean(ps.map(p => p.y)), stumps: Stump[] = [], xs = ps.map(p => p.x), at = (x: number, k = stumps.length) => base + rate * sum(stumps.slice(0, k).map(s => stumpAt(s, x)))
  for (let i = 0; i < rounds; i++) stumps.push(stump(xs, ps.map(p => p.y - at(p.x))))
  return { base, stumps, at }
}

/* ---------- groups without labels ---------- */
export interface KShot { centers: XY[]; mine: number[]; cost: number; moved: boolean; s: 1 | 2 | 3 | 4 }
export function kmeans(ps: { x: number; y: number }[], k: number, seed = 1, spread = false): KShot[] {
  const r = rng(seed), first: XY[] = []
  while (first.length < k) {
    if (!spread || !first.length) { const p = ps[Math.floor(r() * ps.length)]; if (!first.some(c => c[0] === p.x && c[1] === p.y)) first.push([p.x, p.y]); continue }
    const d = ps.map(p => Math.min(...first.map(c => (p.x - c[0]) ** 2 + (p.y - c[1]) ** 2))); let t = r() * sum(d), i = 0; while ((t -= d[i]) > 0 && i < ps.length - 1) i++
    first.push([ps[i].x, ps[i].y])
  }
  const near = (cs: XY[]) => ps.map(p => argmax(cs.map(c => -((p.x - c[0]) ** 2 + (p.y - c[1]) ** 2)))), cost = (cs: XY[], m: number[]) => sum(ps.map((p, i) => (p.x - cs[m[i]][0]) ** 2 + (p.y - cs[m[i]][1]) ** 2))
  const out: KShot[] = [{ centers: first, mine: ps.map(() => -1), cost: NaN, moved: false, s: 1 }]
  for (let cs = first, mine: number[] = []; out.length < 60;) {
    const m = near(cs), same = m.every((v, i) => v === mine[i]); mine = m
    if (same) { out.push({ centers: cs, mine, cost: cost(cs, mine), moved: false, s: 4 }); break }
    out.push({ centers: cs, mine, cost: cost(cs, mine), moved: false, s: 2 })
    cs = cs.map((c, j) => { const q = ps.filter((_, i) => mine[i] === j); return q.length ? [mean(q.map(p => p.x)), mean(q.map(p => p.y))] as XY : c })
    out.push({ centers: cs, mine, cost: cost(cs, mine), moved: true, s: 3 })
  }
  return out
}
/** The best of several starts, for the elbow curve. */
export const elbow = (ps: { x: number; y: number }[], top = 7) => Array.from({ length: top }, (_, i) => Math.min(...Array.from({ length: 12 }, (_, s) => kmeans(ps, i + 1, s + 1, true).at(-1)!.cost)))

export interface DShot { at: number; label: number[]; kind: ('new' | 'core' | 'edge' | 'noise')[]; s: 1 | 2 | 3 | 4; near: number; g: number }
/** label -1 = nobody has looked yet or noise. */
export function dbscan(ps: { x: number; y: number }[], eps: number, min: number): DShot[] {
  const n = ps.length, near = ps.map(p => ps.flatMap((q, j) => dist(p, q) <= eps ? [j] : [])), label = Array(n).fill(-1) as number[], kind = Array(n).fill('new') as DShot['kind'], out: DShot[] = []; let g = -1
  const shot = (s: DShot['s'], at: number) => out.push({ at, label: [...label], kind: [...kind], s, near: at < 0 ? 0 : near[at].length, g })
  for (let i = 0; i < n; i++) {
    if (kind[i] !== 'new') continue
    if (near[i].length < min) { kind[i] = 'noise'; shot(1, i); continue }
    g++; kind[i] = 'core'; label[i] = g; shot(2, i)
    for (let q = [...near[i]], k = 0; k < q.length; k++) {
      const j = q[k]; if (kind[j] === 'noise') { kind[j] = 'edge'; label[j] = g; continue } if (kind[j] !== 'new') continue
      label[j] = g; if (near[j].length >= min) { kind[j] = 'core'; q.push(...near[j]) } else kind[j] = 'edge'
      shot(3, j)
    }
  }
  shot(4, -1); return out
}

export interface Merge { a: number; b: number; d: number; items: number[] }
/** Average distance between groups. New groups get the numbers n, n + 1 and so on. */
export function hierarchy(ps: { x: number; y: number }[]): Merge[] {
  const live = new Map(ps.map((_, i) => [i, [i]])), out: Merge[] = []; let id = ps.length
  while (live.size > 1) {
    let best = { d: Infinity, a: 0, b: 0 }; const ks = [...live.keys()]
    ks.forEach((a, i) => ks.slice(i + 1).forEach(b => { const d = mean(live.get(a)!.flatMap(p => live.get(b)!.map(q => dist(ps[p], ps[q])))); if (d < best.d) best = { d, a, b } }))
    const items = [...live.get(best.a)!, ...live.get(best.b)!]; live.delete(best.a); live.delete(best.b); live.set(id++, items); out.push({ a: best.a, b: best.b, d: best.d, items })
  }
  return out
}

/* ---------- PCA ---------- */
export function pca(ps: { x: number; y: number }[]) {
  const mx = mean(ps.map(p => p.x)), my = mean(ps.map(p => p.y)), a = mean(ps.map(p => (p.x - mx) ** 2)), c = mean(ps.map(p => (p.y - my) ** 2)), b = mean(ps.map(p => (p.x - mx) * (p.y - my)))
  const best = .5 * Math.atan2(2 * b, a - c), kept = (t: number) => (a * Math.cos(t) ** 2 + 2 * b * Math.sin(t) * Math.cos(t) + c * Math.sin(t) ** 2) / (a + c)
  return { mx, my, best, kept }
}

/* ---------- learning by trying ---------- */
/** S start, G goal, # wall, X hole. */
export const MAZE = ['S..#..', '.#..X.', '...#..', 'X.....', '..#X.G']
export const MOVES: [number, number, string][] = [[0, -1, 'up'], [1, 0, 'right'], [0, 1, 'down'], [-1, 0, 'left']]
export class Learner {
  q = MAZE.map(r => [...r].map(() => [0, 0, 0, 0])); x = 0; y = 0; games = 0; wins = 0; steps = 0; last: number[] = []; r: () => number
  constructor(seed = 3) { this.r = rng(seed) }
  best(x: number, y: number) { return argmax(this.q[y][x]) }
  /** One move. `curious` is how often it tries a random one. */
  move(curious: number, rate = .5, future = .92) {
    const { x, y } = this, a = this.r() < curious || !this.q[y][x].some(v => v) ? Math.floor(this.r() * 4) : this.best(x, y), [dx, dy] = MOVES[a]
    let nx = x + dx, ny = y + dy; if (!MAZE[ny]?.[nx] || MAZE[ny][nx] === '#') { nx = x; ny = y }
    const cell = MAZE[ny][nx], end = cell === 'G' || cell === 'X' || ++this.steps > 60, prize = cell === 'G' ? 10 : cell === 'X' ? -10 : -.15
    this.q[y][x][a] += rate * (prize + (cell === 'G' || cell === 'X' ? 0 : future * Math.max(...this.q[ny][nx])) - this.q[y][x][a])
    this.x = nx; this.y = ny
    if (end) { this.games++; if (cell === 'G') this.wins++; this.last = [...this.last, +(cell === 'G')].slice(-20); this.steps = 0 }
    return end
  }
  home() { this.x = 0; this.y = 0 }
  /** Follows the best known move from the start. */
  route() { let x = 0, y = 0; const way: XY[] = [[0, 0]]; while (way.length < 30 && MAZE[y][x] !== 'G' && MAZE[y][x] !== 'X') { const [dx, dy] = MOVES[this.best(x, y)], c = MAZE[y + dy]?.[x + dx]; if (!c || c === '#') break; x += dx; y += dy; way.push([x, y]) } return way }
}

/* ---------- neural network ---------- */
export type Act = 'relu' | 'tanh' | 'sigmoid' | 'line'
export const acts: Record<Act, { name: string; f: (z: number) => number; d: (a: number, z: number) => number; say: string }> = {
  relu: { name: 'ReLU', f: z => Math.max(0, z), d: (_, z) => +(z > 0), say: 'Below zero it stays silent. Above zero it passes the number on.' },
  sigmoid: { name: 'Sigmoid', f: sigmoid, d: a => a * (1 - a), say: 'Squeezes any number between 0 and 1, like a chance.' },
  tanh: { name: 'Tanh', f: Math.tanh, d: a => 1 - a * a, say: 'Squeezes any number between −1 and 1.' },
  line: { name: 'None', f: z => z, d: () => 1, say: 'Passes the sum on unchanged. Then even many layers can only draw a straight line.' },
}
/** A small network for two inputs and one yes or no answer. It learns with Adam. */
export class Net {
  /** w[layer][to][from]. The last one of each row is the bias. */
  w: number[][][]; private m: number[][][]; private v: number[][][]; private t = 0; sizes: number[]; act: Act
  constructor(sizes: number[], act: Act, seed = 1) {
    this.sizes = sizes; this.act = act; const r = rng(seed)
    this.w = sizes.slice(1).map((n, l) => Array.from({ length: n }, () => Array.from({ length: sizes[l] + 1 }, (_, i) => i === sizes[l] ? 0 : gauss(r) * Math.sqrt((act === 'relu' ? 2 : 1) / sizes[l]))))
    const zero = () => this.w.map(L => L.map(q => q.map(() => 0))); this.m = zero(); this.v = zero()
  }
  /** The numbers that leave every neuron, layer by layer. */
  run(x: number[]): number[][] {
    const out = [x]
    this.w.forEach((L, l) => { const a = out[l], f = l === this.w.length - 1 ? sigmoid : acts[this.act].f; out.push(L.map(q => { let z = q[a.length]; for (let i = 0; i < a.length; i++) z += q[i] * a[i]; return f(z) })) })
    return out
  }
  static see = (p: { x: number; y: number }) => [(p.x - 5) / 2.5, (p.y - 5) / 2.5]
  loss(ps: P[]) { return mean(ps.map(p => { const o = clamp(this.run(Net.see(p)).at(-1)![0], 1e-6, 1 - 1e-6); return -(p.c ? Math.log(o) : Math.log(1 - o)) })) }
  right(ps: P[]) { return mean(ps.map(p => +(+(this.run(Net.see(p)).at(-1)![0] > .5) === p.c))) }
  step(ps: P[], rate: number) {
    const g = this.w.map(L => L.map(q => q.map(() => 0)))
    for (const p of ps) {
      const a = this.run(Net.see(p)); let d = [a.at(-1)![0] - p.c]
      for (let l = this.w.length - 1; l >= 0; l--) {
        this.w[l].forEach((_, j) => { a[l].forEach((v, i) => { g[l][j][i] += d[j] * v }); g[l][j][a[l].length] += d[j] })
        // the slope of the squeeze, from the number that left the neuron (for ReLU that is above zero exactly when the sum is)
        if (l) d = a[l].map((v, i) => sum(this.w[l].map((q, j) => q[i] * d[j])) * acts[this.act].d(v, v))
      }
    }
    this.t++; const c1 = 1 - .9 ** this.t, c2 = 1 - .999 ** this.t
    this.w.forEach((L, l) => L.forEach((q, j) => q.forEach((_, i) => { const e = g[l][j][i] / ps.length, m = this.m[l][j][i] = .9 * this.m[l][j][i] + .1 * e, v = this.v[l][j][i] = .999 * this.v[l][j][i] + .001 * e * e; q[i] -= rate * (m / c1) / (Math.sqrt(v / c2) + 1e-8) })))
  }
}

/* ---------- one round of learning, by hand ---------- */
export interface Tiny { w: number[]; x: XY; y: number }
/** Two inputs, two hidden sigmoid neurons, one sigmoid answer. w = [x1h1, x2h1, x1h2, x2h2, h1o, h2o]. */
export function tiny({ w, x, y }: Tiny) {
  const z1 = w[0] * x[0] + w[1] * x[1], z2 = w[2] * x[0] + w[3] * x[1], h1 = sigmoid(z1), h2 = sigmoid(z2), zo = w[4] * h1 + w[5] * h2, o = sigmoid(zo), loss = (o - y) ** 2
  const dO = 2 * (o - y) * o * (1 - o), d1 = dO * w[4] * h1 * (1 - h1), d2 = dO * w[5] * h2 * (1 - h2)
  return { z1, z2, h1, h2, zo, o, loss, dO, d1, d2, g: [d1 * x[0], d1 * x[1], d2 * x[0], d2 * x[1], dO * h1, dO * h2] }
}

/* ---------- filters on a picture ---------- */
export type Grid = number[][]
export const filters: { id: string; name: string; k: Grid; say: string }[] = [
  { id: 'v', name: 'Upright edges', k: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], say: 'High where there is ink on the right side and none on the left.' },
  { id: 'h', name: 'Flat edges', k: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], say: 'High where there is ink below and none above.' },
  { id: 'd', name: 'Slanted lines', k: [[2, -1, -1], [-1, 2, -1], [-1, -1, 2]], say: 'High on a line that runs like a backslash.' },
  { id: 'o', name: 'Outline', k: [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]], say: 'High where a pixel differs from its neighbours.' },
  { id: 'b', name: 'Blur', k: [[1, 1, 1], [1, 1, 1], [1, 1, 1]].map(r => r.map(() => 1 / 9)), say: 'The average of nine pixels, so sharp edges turn soft.' },
]
export const slide = (img: Grid, k: Grid): Grid => Array.from({ length: img.length - 2 }, (_, y) => Array.from({ length: img[0].length - 2 }, (_, x) => sum(k.flatMap((r, j) => r.map((v, i) => v * img[y + j][x + i])))))
export const rectify = (g: Grid): Grid => g.map(r => r.map(v => Math.max(0, v)))
export const pool = (g: Grid): Grid => Array.from({ length: g.length >> 1 }, (_, y) => Array.from({ length: g[0].length >> 1 }, (_, x) => Math.max(g[2 * y][2 * x], g[2 * y][2 * x + 1], g[2 * y + 1][2 * x], g[2 * y + 1][2 * x + 1])))

/* ---------- memory in a chain ---------- */
const HID = 6
/** Reads word numbers one by one. The weights are fixed and not trained: this only shows how long memory lasts. */
export function chain(kind: 'rnn' | 'lstm', words: number[]) {
  const r = rng(12), mat = (s: number) => Array.from({ length: HID }, () => Array.from({ length: HID }, () => gauss(r) * s)), U = mat(.9), W = mat(.24), Ui = mat(.5), Uf = mat(.3), Uo = mat(.3)
  const vec = (w: number) => { const q = rng(w * 71 + 5); return Array.from({ length: HID }, () => gauss(q)) }, mul = (M: Grid, v: number[]) => M.map(m => sum(m.map((a, i) => a * v[i])))
  const run = (skip: number) => {
    let h = Array(HID).fill(0) as number[], c = [...h]
    return words.map((w, t) => {
      const x = t === skip ? Array(HID).fill(0) as number[] : vec(w), a = mul(U, x).map((v, i) => Math.tanh(v + mul(W, h)[i]))
      if (kind === 'rnn') h = a
      else { const keep = mul(Uf, x).map(v => sigmoid(v + 3)), add = mul(Ui, x).map(v => sigmoid(v - .2)), show = mul(Uo, x).map(v => sigmoid(v + 1)); c = c.map((v, i) => keep[i] * v + add[i] * a[i]); h = c.map((v, i) => show[i] * Math.tanh(v)) }
      return kind === 'rnn' ? h : c
    })
  }
  const all = run(-1), without = words.map((_, i) => run(i)), gap = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]))
  // how much of word i is still in the memory after word t, compared with the moment it was read
  return { h: all, left: words.map((_, t) => words.map((_, i) => i > t ? 0 : clamp(gap(all[t], without[i][t]) / (gap(all[i], without[i][i]) || 1), 0, 1))) }
}
