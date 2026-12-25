/** One tick of a race: the array after it, and the places just touched. Every compare and every write costs one tick,
 *  so the lanes are fair and the finish order shows the real amount of work. */
export interface Tick { a: number[]; i: number; j: number }
type Run = (a: number[], less: (i: number, j: number) => boolean, swap: (i: number, j: number) => void, set: (i: number, x: number, from?: number) => void, look: (i: number) => void) => void

const insertion = (gap: number): Run => (a, less, swap) => { for (let i = gap; i < a.length; i++) for (let j = i; j >= gap && less(j, j - gap); j -= gap) swap(j, j - gap) }
const runs: Record<number, Run> = {
  201: (a, less, swap) => { for (let e = a.length - 1, on = true; on && e > 0; e--) { on = false; for (let i = 0; i < e; i++) if (less(i + 1, i)) { swap(i, i + 1); on = true } } },
  202: (a, less, swap) => { for (let i = 0; i < a.length - 1; i++) { let b = i; for (let j = i + 1; j < a.length; j++) if (less(j, b)) b = j; if (b !== i) swap(i, b) } },
  203: insertion(1),
  204: (a, less, _, set) => { const go = (l: number, r: number) => { if (l >= r) return; const m = (l + r) >> 1; go(l, m); go(m + 1, r); const t: number[] = []; let i = l, j = m + 1; while (i <= m && j <= r) t.push(less(j, i) ? a[j++] : a[i++]); while (i <= m) t.push(a[i++]); while (j <= r) t.push(a[j++]); t.forEach((x, k) => set(l + k, x)) }; go(0, a.length - 1) },
  205: (a, less, swap) => { const go = (l: number, r: number) => { if (l >= r) return; const m = (l + r) >> 1; if (m !== r) swap(m, r); let i = l; for (let j = l; j < r; j++) if (less(j, r)) { if (i !== j) swap(i, j); i++ } if (i !== r) swap(i, r); go(l, i - 1); go(i + 1, r) }; go(0, a.length - 1) },
  206: (a, less, swap) => { const n = a.length, sink = (i: number, s: number) => { for (; ;) { let b = i; for (const k of [2 * i + 1, 2 * i + 2]) if (k < s && less(b, k)) b = k; if (b === i) return; swap(i, b); i = b } }; for (let i = (n >> 1) - 1; i >= 0; i--) sink(i, n); for (let e = n - 1; e > 0; e--) { swap(0, e); sink(0, e) } },
  207: (a, _l, _s, set, look) => { const hi = Math.max(...a), c = Array(hi + 1).fill(0) as number[]; a.forEach((x, i) => { look(i); c[x]++ }); let k = 0; c.forEach((n, x) => { while (n--) set(k++, x) }) },
  208: (a, _l, _s, set, look) => { const hi = Math.max(...a); for (let p = 1; hi >= p; p *= 10) { const b: number[][] = Array.from({ length: 10 }, () => []); a.forEach((x, i) => { look(i); b[Math.floor(x / p) % 10].push(x) }); b.flat().forEach((x, i) => set(i, x)) } },
  210: (a, ...f) => { for (let g = a.length >> 1; g > 0; g >>= 1) insertion(g)(a, ...f) },
  211: (a, less, swap) => { let l = 0, r = a.length - 1, on = true; while (on && l < r) { on = false; for (let i = l; i < r; i++) if (less(i + 1, i)) { swap(i, i + 1); on = true } r--; for (let i = r; i > l; i--) if (less(i, i - 1)) { swap(i, i - 1); on = true } l++ } },
  212: (a, less, swap) => { let g = a.length, on = true; while (g > 1 || on) { g = Math.max(1, Math.floor(g * 10 / 13)); on = false; for (let i = 0; i + g < a.length; i++) if (less(i + g, i)) { swap(i, i + g); on = true } } },
}
export const racers = Object.keys(runs).map(Number)

export function ticks(id: number, input: number[]): Tick[] {
  const a = [...input], out: Tick[] = [{ a: [...a], i: -1, j: -1 }], tick = (i: number, j: number) => { out.push({ a: [...a], i, j }) }
  runs[id](a, (i, j) => { tick(i, j); return a[i] < a[j] }, (i, j) => { [a[i], a[j]] = [a[j], a[i]]; tick(i, j); tick(i, j) }, (i, x) => { a[i] = x; tick(i, i) }, i => tick(i, i))
  out.push({ a: [...a], i: -1, j: -1 })
  return out
}

export const shapes = { random: 'Random', nearly: 'Almost sorted', reversed: 'Reversed', few: 'Many repeats' } as const
export type Shape = keyof typeof shapes
export function field(shape: Shape, n = 28): number[] {
  const a = Array.from({ length: n }, (_, i) => i + 1), rnd = (k: number) => Math.floor(Math.random() * k)
  if (shape === 'reversed') return a.reverse()
  if (shape === 'few') return a.map(() => [7, 14, 21, 28][rnd(4)])
  if (shape === 'nearly') { for (let k = 0; k < 3; k++) { const i = rnd(n - 2);[a[i], a[i + 2]] = [a[i + 2], a[i]] } return a }
  for (let i = n - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]] }
  return a
}
