import type { Frame, Val } from './kit.ts'

/** Which item sits at each place, and where it came from (-1 = new, or its own place = did not move). */
export interface Track { key: Record<number, string>; from: Record<number, number> }

const items = (p: Frame['p'][number]): [number, Val][] | null =>
  p.k === 'arr' || p.k === 'bars' ? (p.v as Val[]).map((x, i) => [i, x]) : p.k === 'tree' ? Object.entries(p.v).map(([i, x]) => [+i, x]) : null

/** Follows values from frame to frame, so a swap is drawn as two items trading places.
 *  A value that left one place and shows up in another in the same frame is the same item. */
export function follow(frames: Frame[]): Track[][] {
  let n = 0
  const last: Record<string, { v: Map<number, Val>; t: Track }> = {}
  return frames.map(f => f.p.map((p, slot) => {
    const now = items(p), id = `${p.k}${slot}`, t: Track = { key: {}, from: {} }
    if (!now) return t
    const old = last[id], free: number[] = []
    if (old) for (const [i, x] of old.v) if (!now.some(([j, y]) => j === i && y === x)) free.push(i)
    for (const [i, x] of now) if (old && old.v.get(i) === x) { t.key[i] = old.t.key[i]; t.from[i] = i }
    for (const [i, x] of now) {
      if (t.key[i]) continue
      const at = free.filter(j => old!.v.get(j) === x).sort((a, b) => Math.abs(a - i) - Math.abs(b - i))[0]
      if (at === undefined) { t.key[i] = `k${n++}`; t.from[i] = -1; continue }
      free.splice(free.indexOf(at), 1); t.key[i] = old!.t.key[at]; t.from[i] = at
    }
    last[id] = { v: new Map(now), t }
    return t
  }))
}
