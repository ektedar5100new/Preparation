export type Tone = 'a' | 'b' | 'g' | 'o' | 'r' | 'x' // active, blue, good, orange, bad, faded
export type Val = string | number
export type HL = Record<string | number, Tone | undefined>
export type Ptr = Record<string, number>

export type Panel =
  | { k: 'arr'; v: Val[]; label?: string; hl?: HL; ptr?: Ptr; win?: [number, number]; noIdx?: boolean }
  | { k: 'stack' | 'queue'; v: Val[]; label: string; hl?: HL }
  | { k: 'map'; v: [Val, Val, Tone?][]; label: string }
  | { k: 'vars'; v: Record<string, Val> }
  | { k: 'list'; v: Val[]; next: number[]; hl?: HL; ptr?: Ptr; label?: string }
  | { k: 'tree'; v: Record<number, Val>; hl?: HL; tag?: Record<number, Val>; label?: string }
  | { k: 'graph'; n: { t: Val; x: number; y: number }[]; e: Edge[]; hl?: HL; tag?: Record<number, Val>; label?: string }
  | { k: 'grid'; v: Val[][]; hl?: HL; row?: Val[]; col?: Val[]; label?: string }
  | { k: 'bars'; v: number[]; hl?: HL; ptr?: Ptr; water?: [number, number, number]; line?: number; label?: string; win?: [number, number]; up?: number[]; cmp?: Cmp[]; tall?: 1 | 2 }
  | { k: 'boxes'; v: Val[][]; names: Val[]; label?: string; on?: number; tone?: Tone }
  | { k: 'iv'; v: [number, number][]; hl?: HL; at?: number | null; label?: string }
  | { k: 'tiles'; boards: string[][]; label?: string }
/** Two bars being compared: their places, the words on the badge, and its colour. */
export type Cmp = [number, number, string, Tone]
export type Edge = [number, number, { t?: string; dir?: boolean; tone?: Tone }?]

export interface Frame { s: number; c: string; note: string; p: Panel[] }
export type Trace = { frames: Frame[]; result: unknown }

/** Records the frames of one run. s = step number on the card, c = code labels to light up. */
export class Rec {
  frames: Frame[] = []
  add(s: number, c: string, note: string, ...p: Panel[]) {
    this.frames.push({ s, c, note, p: JSON.parse(JSON.stringify(p)) })
  }
  end(result: unknown): Trace { return { frames: this.frames, result } }
}

type O<K extends Panel['k']> = Omit<Extract<Panel, { k: K }>, 'k' | 'v'>
export const arr = (v: Val[] | string, o: O<'arr'> = {}): Panel => ({ k: 'arr', v: [...v], ...o })
export const stack = (label: string, v: Val[], hl?: HL): Panel => ({ k: 'stack', label, v: [...v], hl })
export const queue = (label: string, v: Val[], hl?: HL): Panel => ({ k: 'queue', label, v: [...v], hl })
export const map = (label: string, v: [Val, Val, Tone?][]): Panel => ({ k: 'map', label, v })
export const vars = (v: Record<string, Val>): Panel => ({ k: 'vars', v })
export const list = (v: Val[], next: number[], o: O<'list'> | object = {}): Panel => ({ k: 'list', v, next, ...o })
export const tree = (v: Record<number, Val>, o: O<'tree'> = {}): Panel => ({ k: 'tree', v, ...o })
export const grid = (v: Val[][], o: O<'grid'> = {}): Panel => ({ k: 'grid', v, ...o })
export const bars = (v: number[], o: O<'bars'> = {}): Panel => ({ k: 'bars', v, ...o })
export const boxes = (names: Val[], v: Val[][], o: O<'boxes'> | object = {}): Panel => ({ k: 'boxes', names, v, ...o } as Panel)
export const iv = (v: [number, number][], o: O<'iv'> = {}): Panel => ({ k: 'iv', v, ...o })

/** Array-backed heap shown as a tree. `before(a, b)` is true when a belongs above b. */
export class Heap<X> {
  a: X[] = []
  before: (x: X, y: X) => boolean
  show: (x: X) => Val
  constructor(before: (x: X, y: X) => boolean, show: (x: X) => Val = String as never) { this.before = before; this.show = show }
  get top() { return this.a[0] }
  push(x: X, onMove?: (i: number) => void) {
    const a = this.a; a.push(x); let i = a.length - 1; onMove?.(i)
    while (i && this.before(a[i], a[(i - 1) >> 1])) { const p = (i - 1) >> 1;[a[i], a[p]] = [a[p], a[i]]; i = p; onMove?.(i) }
  }
  pop(onMove?: (i: number) => void) {
    const a = this.a, t = a[0], last = a.pop()!; if (!a.length) return t
    a[0] = last; let i = 0; onMove?.(0)
    for (; ;) {
      let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < a.length && this.before(a[c], a[m])) m = c
      if (m === i) return t
      ;[a[i], a[m]] = [a[m], a[i]]; i = m; onMove?.(i)
    }
  }
  panel(label: string, hl: HL = {}): Panel {
    return tree(Object.fromEntries(this.a.map((x, i) => [i + 1, this.show(x)])), { label, hl: Object.fromEntries(Object.entries(hl).map(([i, t]) => [+i + 1, t])) })
  }
}
export const minHeap = () => new Heap<number>((a, b) => a < b)

/** Level-order list (LeetCode style) to heap positions: root 1, children 2i and 2i + 1. */
export const lc = (v: (number | null)[]): Record<number, number> => {
  const out: Record<number, number> = {}; if (v[0] == null) return out
  out[1] = v[0]; const q = [1]; let k = 1
  while (q.length && k < v.length) {
    const i = q.shift()!
    for (const c of [2 * i, 2 * i + 1]) { if (k < v.length && v[k] != null) { out[c] = v[k]!; q.push(c) } k++ }
  }
  return out
}
export const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i)
export const paint = (ix: number[], t: Tone): HL => Object.fromEntries(ix.map(i => [i, t]))
