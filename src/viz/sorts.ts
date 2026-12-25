import { Rec, arr, boxes, grid, paint, range, tree, vars, type Cmp, type HL, type Panel, type Ptr, type Tone, type Trace } from './kit.ts'

type Bar = Extract<Panel, { k: 'bars' }>
type Look = Partial<Omit<Bar, 'k' | 'v' | 'hl'>>

/** Records a sort. Places in `done` stay green, because those numbers will never move again. */
class S extends Rec {
  a: number[]
  done = new Set<number>()
  room: 1 | 2 = 1 // rows of badges above the bars
  constructor(a: number[]) { super(); this.a = [...a] }
  bar(hl: HL = {}, o: Look = {}): Panel { return { k: 'bars', v: [...this.a], tall: this.room, ...o, hl: { ...paint([...this.done], 'g'), ...hl } } }
  swap(i: number, j: number) { [this.a[i], this.a[j]] = [this.a[j], this.a[i]] }
  /** Badge text such as "5 > 2", red when the pair has to change. */
  cmp(i: number, j: number, bad = this.a[i] > this.a[j]): Cmp { const x = this.a[i], y = this.a[j]; return [i, j, `${x} ${x > y ? '>' : x < y ? '<' : '='} ${y}`, bad ? 'r' : 'g'] }
  all() { this.done = new Set(this.a.keys()) }
  finish(s: number, c: string, note: string, ...more: Panel[]): Trace { this.all(); this.add(s, c, note, this.bar(), ...more); return this.end([...this.a]) }
}
const pair = (i: number, j: number, t: Tone = 'a'): HL => ({ [i]: t, [j]: t })

/** Picks a[i] up and slides it left past bigger numbers in one move. Used where insertion sort is only a helper. */
function insertRun(R: S, l: number, r: number, s: number, c: string) {
  for (let i = l + 1; i <= r; i++) {
    const key = R.a[i]; let j = i
    while (j > l && R.a[j - 1] > key) j--
    if (j === i) { R.add(s, c, `${key} is not smaller than ${R.a[i - 1]}, so it stays.`, R.bar({ [i]: 'a' }, { win: [l, r], cmp: [R.cmp(i - 1, i)] })); continue }
    R.add(s, c, `Pick up ${key}. ${i - j === 1 ? 'One number is' : `${i - j} numbers are`} bigger.`, R.bar({ ...paint(range(j, i), 'o'), [i]: 'a' }, { win: [l, r], up: [i] }))
    R.a.splice(j, 0, R.a.splice(i, 1)[0])
    R.add(s, c, `${key} drops into the gap and the bigger ones slide right.`, R.bar({ ...paint(range(j + 1, i + 1), 'o'), [j]: 'a' }, { win: [l, r] }))
  }
}

/** Merge of a[l..m] and a[m+1..r], showing the take-the-smaller duel. */
function merge(R: S, l: number, m: number, r: number, s: [number, number, number], c: [string, string, string]) {
  const a = R.a, tmp: number[] = []; let i = l, j = m + 1
  const show = (hl: HL, o: Look = {}) => [R.bar({ ...paint(range(l, i), 'x'), ...paint(range(i, m + 1), 'b'), ...paint(range(m + 1, j), 'x'), ...paint(range(j, r + 1), 'o'), ...hl }, { win: [l, r], ...o }), arr(tmp, { label: 'tmp', noIdx: true, hl: { [tmp.length - 1]: 'g' } })] as const
  while (i <= m && j <= r) {
    const left = a[i] <= a[j], x = left ? a[i] : a[j], badge: Cmp = [i, j, `${a[i]} ${left ? '≤' : '>'} ${a[j]}`, 'a'], from = left ? i : j
    tmp.push(x)
    R.add(s[0], c[0], `Front against front: ${a[i]} and ${a[j]}. Take ${x}.`, ...show({ [from]: 'a' }, { cmp: [badge] }))
    left ? i++ : j++
  }
  const rest = [...a.slice(i, m + 1), ...a.slice(j, r + 1)]; tmp.push(...rest); i = m + 1; j = r + 1
  R.add(s[1], c[1], `One side is empty, so ${rest.join(', ')} can just follow.`, ...show({}))
  // keep equal numbers in their old order, so the bars glide without crossing
  for (let k = 0; k < tmp.length; k++) a[l + k] = tmp[k]
  R.add(s[2], c[2], `Copy back. Places ${l} to ${r} are in order.`, R.bar(paint(range(l, r + 1), 'g'), { win: [l, r] }), arr(tmp, { label: 'tmp', noIdx: true }))
}

export const sortTraces: Record<number, (a: number[]) => Trace> = {
  201(v) { // bubble
    const R = new S(v), n = v.length
    for (let end = n - 1; end > 0; end--) {
      let quiet = true
      for (let i = 0; i < end; i++) {
        const bad = R.a[i] > R.a[i + 1]
        R.add(1, 'b', bad ? `${R.a[i]} is bigger than ${R.a[i + 1]}. Wrong order.` : `${R.a[i]} and ${R.a[i + 1]} are fine.`, R.bar(pair(i, i + 1), { cmp: [R.cmp(i, i + 1)], ptr: { i, end } }))
        if (bad) { R.swap(i, i + 1); quiet = false; R.add(2, 'c', `Swap. ${R.a[i + 1]} floats to the right.`, R.bar({ [i]: 'b', [i + 1]: 'o' }, { ptr: { i, end } })) }
      }
      if (quiet) return R.finish(4, 'd', 'A whole walk without a swap. Everything is in order, so stop early.')
      R.done.add(end); R.add(3, 'a', `${R.a[end]} was the biggest in this walk. Its place is final.`, R.bar({}, { ptr: { end } }))
    }
    return R.finish(4, 'd', 'Only one number is left, so it is in place too.')
  },
  202(v) { // selection
    const R = new S(v), n = v.length
    for (let i = 0; i < n - 1; i++) {
      let best = i
      R.add(1, 'a', `Start round ${i + 1}: ${R.a[i]} is the smallest so far.`, R.bar({ [i]: 'o' }, { ptr: { i, best } }))
      for (let j = i + 1; j < n; j++) {
        const less = R.a[j] < R.a[best], cmp = R.cmp(j, best, false), was = best
        if (less) best = j
        R.add(2, 'b', less ? `${R.a[j]} is smaller than ${R.a[was]}. Remember it.` : `${R.a[j]} is not smaller than ${R.a[best]}.`, R.bar({ [was]: less ? undefined : 'o', [j]: less ? 'o' : 'a' }, { ptr: { i, j, best }, cmp: [cmp] }))
      }
      const x = R.a[best]; R.swap(i, best); R.done.add(i)
      R.add(3, 'c', best === i ? `${x} is already in front.` : `Swap ${x} to the front of the unsorted part.`, R.bar(best === i ? {} : { [best]: 'b' }, { ptr: { i } }))
      if (i < n - 2) R.add(4, 'd', `Places 0 to ${i} are final. The unsorted part starts at ${i + 1}.`, R.bar({}, { win: [i + 1, n - 1] }))
    }
    return R.finish(4, 'd', 'The last number has nowhere else to go. Sorted.')
  },
  203(v) { // insertion
    const R = new S(v), n = v.length
    for (let i = 1; i < n; i++) {
      const key = R.a[i]; let j = i
      const look = (hl: HL, o: Look = {}) => R.bar({ ...paint(range(0, i + 1), 'g'), ...hl }, { up: [j], ptr: { key: j }, ...o })
      R.add(1, 'a', `Pick up ${key}. The cards on its left are already sorted.`, look({ [i]: 'a' }))
      while (j > 0) {
        const big = R.a[j - 1] > key
        R.add(2, 'b', big ? `${R.a[j - 1]} is bigger than ${key}.` : `${R.a[j - 1]} is not bigger than ${key}. Stop here.`, look({ [j]: 'a', [j - 1]: big ? 'o' : 'b' }, { cmp: [R.cmp(j - 1, j)] }))
        if (!big) break
        R.swap(j - 1, j); j--
        R.add(3, 'c', `${R.a[j + 1]} slides one place right.`, look({ [j]: 'a', [j + 1]: 'o' }))
      }
      R.add(4, 'd', `Drop ${key} into the gap at ${j}.`, R.bar({ ...paint(range(0, i + 1), 'g'), [j]: 'a' }))
    }
    return R.finish(4, 'd', 'Every card is in your hand, in order.')
  },
  204(v) { // merge
    const R = new S(v)
    const go = (l: number, r: number) => {
      if (l >= r) return
      const m = l + ((r - l) >> 1)
      R.add(1, 'a', `Cut ${R.a.slice(l, r + 1).join(' ')} into ${R.a.slice(l, m + 1).join(' ')} and ${R.a.slice(m + 1, r + 1).join(' ')}.`, R.bar({ ...paint(range(l, m + 1), 'b'), ...paint(range(m + 1, r + 1), 'o') }, { win: [l, r] }), arr([], { label: 'tmp', noIdx: true }))
      go(l, m); go(m + 1, r); merge(R, l, m, r, [2, 3, 4], ['bc', 'd', 'e'])
    }
    go(0, v.length - 1)
    return R.finish(4, 'e', 'The last merge joined the two halves. Sorted.')
  },
  205(v) { // quick
    const R = new S(v)
    const go = (l: number, r: number) => {
      if (l > r) return
      if (l === r) { R.done.add(l); R.add(4, 'a', `${R.a[l]} is alone, so it is in place.`, R.bar({ [l]: 'g' })); return }
      const p = R.a[r]; let i = l
      const look = (hl: HL, o: Look = {}) => R.bar({ ...paint(range(l, i), 'b'), ...hl, [r]: 'o' }, { win: [l, r], line: p, ...o })
      R.add(1, 'b', `The pivot is ${p}. The dashed line shows its height.`, look({}, { ptr: { i, pivot: r } }))
      for (let j = l; j < r; j++) {
        const small = R.a[j] < p
        R.add(2, 'c', small ? `${R.a[j]} is under the line, so it goes to the left zone.` : `${R.a[j]} is not smaller. Leave it.`, look({ [j]: small ? 'a' : 'x' }, { ptr: { i, j, pivot: r }, cmp: [[j, r, `${R.a[j]} ${small ? '<' : '≥'} ${p}`, small ? 'g' : 'r']] }))
        if (small) { const moved = i !== j; R.swap(i, j); i++; if (moved) R.add(2, 'c', `Swap it to place ${i - 1}. The left zone grows.`, look({}, { ptr: { i, j, pivot: r } })) }
      }
      R.swap(i, r); R.done.add(i)
      R.add(3, 'd', `Put the pivot after the left zone. ${p} is final.`, R.bar({ ...paint(range(l, i), 'b'), [i]: 'g' }, { win: [l, r], line: p }))
      if (l < i || i < r) R.add(4, 'e', 'Now do the same on the left and on the right of it.', R.bar({ ...paint(range(l, i), 'b'), ...paint(range(i + 1, r + 1), 'a') }))
      go(l, i - 1); go(i + 1, r)
    }
    go(0, v.length - 1)
    return R.finish(4, 'e', 'Every number was a pivot or alone once, so all are in place.')
  },
  206(v) { // heap
    const R = new S(v), n = v.length
    const show = (size: number, hl: HL = {}, cmp?: Cmp[]) => [tree(Object.fromEntries(R.a.slice(0, size).map((x, i) => [i + 1, x])), { label: 'max-heap', hl: Object.fromEntries(Object.entries(hl).map(([i, t]) => [+i + 1, t])) }), R.bar(hl, { label: 'nums', cmp })] as const
    const sink = (i: number, size: number, s: number, c: string) => {
      for (; ;) {
        const kids = [2 * i + 1, 2 * i + 2].filter(k => k < size); if (!kids.length) return
        const big = kids.reduce((b, k) => R.a[k] > R.a[b] ? k : b, i)
        if (big === i) { R.add(s, 'b' + c, `${R.a[i]} is at least as big as its children. Done sinking.`, ...show(size, { [i]: 'b' })); return }
        R.add(s, 'a' + c, `The bigger child is ${R.a[big]}, and it beats ${R.a[i]}.`, ...show(size, { [i]: 'a', [big]: 'o' }, [R.cmp(big, i)]))
        R.swap(i, big); R.add(s, 'c' + c, `${R.a[i]} moves up and ${R.a[big]} sinks.`, ...show(size, { [i]: 'o', [big]: 'a' })); i = big
      }
    }
    for (let i = (n >> 1) - 1; i >= 0; i--) { R.add(1, 'd', `Look at the parent ${R.a[i]}.`, ...show(n, { [i]: 'a' })); sink(i, n, 1, 'd') }
    for (let end = n - 1; end > 0; end--) {
      const top = R.a[0]
      R.add(2, 'e', `${top} is on top, so it is the biggest left.`, ...show(end + 1, { 0: 'o', [end]: 'a' })); R.swap(0, end); R.done.add(end)
      R.add(3, 'e', `${top} goes to place ${end} and leaves the heap.`, ...show(end, { 0: 'a' }))
      R.add(4, 'f', `${R.a[0]} is on top now. Does it belong there?`, ...show(end, { 0: 'a' })); sink(0, end, 4, 'f')
    }
    return R.finish(4, 'f', 'The heap is empty and the array is sorted.')
  },
  207(v) { // counting
    const R = new Rec(), lo = Math.min(...v), hi = Math.max(...v), count = Array(hi - lo + 1).fill(0) as number[], out: (number | string)[] = v.map(() => '·')
    const show = (a: HL, c: HL, o: HL = {}, title = 'count', ptr?: Ptr) => [arr(v, { label: 'nums', hl: a, ptr }), grid([count], { label: title, col: range(lo, hi + 1), hl: Object.fromEntries(Object.entries(c).map(([k, t]) => [`0,${k}`, t])) }), arr(out, { label: 'out', hl: o })] as const
    v.forEach((x, i) => { count[x - lo]++; R.add(1, 'a', `Here is a ${x}. The counter for ${x} is now ${count[x - lo]}.`, ...show({ [i]: 'a' }, { [x - lo]: 'a' }, {}, 'count', { x: i })) })
    for (let k = 1; k < count.length; k++) { const was = count[k]; count[k] += count[k - 1]; R.add(2, 'b', `${was} + ${count[k - 1]} = ${count[k]}. So ${count[k]} numbers are ${k + lo} or smaller.`, ...show({}, { [k - 1]: 'b', [k]: 'o' }, {}, 'running total')) }
    const put: HL = {}
    for (let i = v.length - 1; i >= 0; i--) {
      const x = v[i], at = --count[x - lo]; out[at] = x; put[at] = 'g'
      R.add(3, 'c', `${x}: the total was ${at + 1}, so it goes to place ${at}.`, ...show({ ...paint(range(i + 1, v.length), 'x'), [i]: 'a' }, { [x - lo]: 'o' }, { ...put, [at]: 'a' }, 'running total', { i }))
    }
    R.add(3, 'd', 'Every number went straight to its place. No comparisons at all.', ...show(paint(range(0, v.length), 'x'), {}, put, 'running total')); return R.end([...out])
  },
  208(v) { // radix
    const R = new Rec(), w = String(Math.max(...v)).length, names = ['ones', 'tens', 'hundreds']; let a = [...v]
    const pad = (x: number) => String(x).padStart(w, '0'), box = () => Array.from({ length: 10 }, () => [] as string[])
    for (let d = 0; d < w; d++) {
      const p = 10 ** d, b = box(), show = (hl: HL, on?: number) => [arr(a.map(pad), { label: 'nums', hl }), boxes(range(0, 10), b, { label: `boxes for the ${names[d]} digit`, on })] as const
      R.add(d ? 4 : 1, 'a', d ? `Next digit: the ${names[d]}. The order from before is kept inside each box.` : 'Look only at the last digit, the ones.', ...show(paint(range(0, a.length), 'b')))
      a.forEach((x, i) => { const k = Math.floor(x / p) % 10; b[k].push(pad(x)); R.add(2, 'b', `${pad(x)} has ${k} in the ${names[d]} place. Drop it into box ${k}.`, ...show({ ...paint(range(0, i), 'x'), [i]: 'a' }, k)) })
      a = b.flat().map(Number)
      R.add(3, 'c', `Collect boxes 0 to 9. The numbers are sorted by their last ${d ? `${d + 1} digits` : 'digit'}.`, arr(a.map(pad), { label: 'nums', hl: paint(range(0, a.length), 'g') }), boxes(range(0, 10), box(), { label: `boxes for the ${names[d]} digit` }))
    }
    R.add(4, 'd', 'No digits are left. Sorted.', arr(a, { label: 'nums', hl: paint(range(0, a.length), 'g') })); return R.end(a)
  },
  209(v) { // bucket
    const R = new S(v), n = v.length, lo = Math.min(...v), hi = Math.max(...v), b: number[][] = v.map(() => [])
    // slice of the range that lands in bucket k
    const first = (k: number) => lo + Math.ceil(k * (hi - lo + 1) / n), names = range(0, n).map(k => { const x = first(k), y = first(k + 1) - 1; return y < x ? '–' : x === y ? `${x}` : `${x}–${y}` })
    const show = (hl: HL, on?: number, tone?: Tone) => [R.bar(hl), boxes(names, b, { label: 'buckets', on, tone })] as const
    R.add(1, 'a', `The numbers run from ${lo} to ${hi}. Cut that range into ${n} equal slices.`, ...show({}))
    v.forEach((x, i) => { const k = Math.floor((x - lo) * n / (hi - lo + 1)); b[k].push(x); R.add(2, 'b', `${x} belongs to bucket ${k}.`, ...show({ ...paint(range(0, i), 'x'), [i]: 'a' }, k)) })
    let at = 0
    b.forEach((c, k) => {
      if (!c.length) return
      const messy = c.some((x, i) => i && c[i - 1] > x); c.sort((x, y) => x - y)
      R.add(3, 'c', c.length === 1 ? `Bucket ${k} holds one number. Nothing to sort.` : messy ? `Sort bucket ${k}: ${c.join(', ')}.` : `Bucket ${k} is already in order: ${c.join(', ')}.`, ...show(paint(range(0, n), 'x'), k, 'g')); at += c.length
    })
    R.a = b.flat(); b.forEach(c => { c.length = 0 })
    R.add(4, 'd', `Empty the buckets from left to right. All ${at} numbers fall into order.`, ...show(paint(range(0, n), 'g')))
    return R.finish(4, 'd', 'Every bucket is smaller than the next one, so the row is sorted.')
  },
  210(v) { // shell
    const R = new S(v), n = v.length; let gap = n >> 1
    R.add(1, 'a', `${n} numbers, so the first gap is ${gap}.`, R.bar({}, { cmp: [[0, gap, `gap ${gap}`, 'b']] }))
    while (gap > 0) {
      for (let i = gap; i < n; i++) {
        const key = R.a[i]; let j = i
        while (j >= gap) {
          const big = R.a[j - gap] > key
          R.add(2, 'b', big ? `${R.a[j - gap]} is bigger than ${key}, one gap back.` : `${R.a[j - gap]} and ${key} are fine.`, R.bar({ [j]: 'a', [j - gap]: big ? 'o' : 'b' }, { up: [j], cmp: [R.cmp(j - gap, j)] }))
          if (!big) break
          R.swap(j - gap, j); j -= gap
          R.add(3, 'c', `${R.a[j + gap]} jumps ${gap === 1 ? 'one place' : `${gap} places`} right.`, R.bar({ [j]: 'a', [j + gap]: 'o' }, { up: [j] }))
        }
      }
      const next = gap >> 1
      if (next) R.add(4, 'a', `Gap ${gap} is finished. Halve it: the gap is now ${next}.`, R.bar({}, { cmp: [[0, next, `gap ${next}`, 'b']] }))
      gap = next
    }
    return R.finish(4, 'd', 'Gap 1 was a normal insertion sort, and it had very little to do.')
  },
  211(v) { // cocktail
    const R = new S(v); let l = 0, r = v.length - 1, moved = true
    const step = (s: number, i: number, c: string, arrow: string) => {
      const bad = R.a[i] > R.a[i + 1]
      R.add(s, c, bad ? `${arrow} ${R.a[i]} is bigger than ${R.a[i + 1]}.` : `${arrow} ${R.a[i]} and ${R.a[i + 1]} are fine.`, R.bar(pair(i, i + 1), { cmp: [R.cmp(i, i + 1)], ptr: { l, r } }))
      if (bad) { R.swap(i, i + 1); moved = true; R.add(s, c, `${arrow} Swap them.`, R.bar(pair(i, i + 1, 'o'), { ptr: { l, r } })) }
    }
    while (moved && l < r) {
      moved = false
      for (let i = l; i < r; i++) step(1, i, 'a', '→')
      R.done.add(r); R.add(3, 'c', `${R.a[r]} reached the right end. Move the right wall in.`, R.bar({}, { ptr: { l, r } })); r--
      for (let i = r; i > l; i--) step(2, i - 1, 'b', '←')
      R.done.add(l); R.add(3, 'c', `${R.a[l]} reached the left end. Move the left wall in.`, R.bar({}, { ptr: { l, r } })); l++
    }
    return R.finish(4, 'd', moved ? 'The walls met. Sorted.' : 'A whole round without a swap. Sorted.')
  },
  212(v) { // comb
    const R = new S(v), n = v.length; let gap = n, moved = true
    while (gap > 1 || moved) {
      gap = Math.max(1, Math.floor(gap * 10 / 13)); moved = false
      R.add(1, 'a', `Shrink the comb: the gap is ${gap}.`, R.bar({}, { cmp: gap < n ? [[0, gap, `gap ${gap}`, 'b']] : [] }))
      for (let i = 0; i + gap < n; i++) {
        const bad = R.a[i] > R.a[i + gap]
        R.add(2, 'b', bad ? `${R.a[i]} is bigger than ${R.a[i + gap]}.` : `${R.a[i]} and ${R.a[i + gap]} are fine.`, R.bar(pair(i, i + gap), { cmp: [R.cmp(i, i + gap)] }))
        if (bad) { R.swap(i, i + gap); moved = true; R.add(3, 'c', `Swap. ${R.a[i]} jumps ${gap === 1 ? 'one place' : `${gap} places`} left.`, R.bar(pair(i, i + gap, 'o'))) }
      }
    }
    return R.finish(4, 'd', 'Gap 1 and not a single swap. Sorted.')
  },
  213(v) { // gnome
    const R = new S(v), n = v.length; let i = 0
    while (i < n) {
      if (!i) { R.add(2, 'b', 'The gnome is at the wall. Step forward.', R.bar({ 0: 'a' }, { ptr: { gnome: 0 } })); i++; continue }
      const bad = R.a[i - 1] > R.a[i]
      R.add(1, 'a', `Compare ${R.a[i - 1]} and ${R.a[i]}. ${bad ? 'Wrong order.' : 'In order.'}`, R.bar(pair(i - 1, i), { ptr: { gnome: i }, cmp: [R.cmp(i - 1, i)] }))
      if (bad) { R.swap(i - 1, i); i--; R.add(3, 'c', 'Swap the pots and step back.', R.bar(pair(i, i + 1, 'o'), { ptr: { gnome: i } })) }
      else { i++; R.add(2, 'b', i < n ? 'Step forward.' : 'Step past the last pot.', R.bar(paint(range(0, i), 'b'), { ptr: { gnome: Math.min(i, n - 1) } })) }
    }
    return R.finish(4, 'd', 'The gnome walked past the last pot. Everything behind him is sorted.')
  },
  214(v) { // odd-even
    const R = new S(v), n = v.length; let quiet = false
    while (!quiet) {
      quiet = true
      for (const s of [0, 1]) {
        const at = range(0, n).filter(i => i % 2 === s && i + 1 < n), bad = at.filter(i => R.a[i] > R.a[i + 1])
        R.add(s + 1, 'ab', `${s ? 'Odd' : 'Even'} pairs, all at once. ${bad.length ? `${bad.length} ${bad.length > 1 ? 'are' : 'is'} in the wrong order.` : 'All fine.'}`, R.bar(Object.assign({}, ...at.map(i => pair(i, i + 1, i % 4 < 2 ? 'a' : 'b'))), { cmp: at.map(i => R.cmp(i, i + 1)) }))
        if (bad.length) { bad.forEach(i => R.swap(i, i + 1)); quiet = false; R.add(3, 'c', bad.length > 1 ? 'They swap at the same time.' : 'That pair swaps.', R.bar(Object.assign({}, ...bad.map(i => pair(i, i + 1, 'o'))))) }
      }
    }
    return R.finish(4, 'd', 'Two quiet rounds in a row. Every neighbour is in order.')
  },
  215(v) { // tree
    const R = new Rec(), t: Record<number, number> = {}, out: number[] = []
    const show = (h: HL, i: number, o: HL = {}) => [arr(v, { label: 'nums', hl: { ...paint(range(0, Math.min(i, v.length)), 'x'), ...(i < v.length ? { [i]: 'a' } : {}) } }), tree(t, { hl: h }), arr(out, { label: 'out', noIdx: true, hl: o })] as const
    v.forEach((x, i) => {
      let at = 1
      if (t[1] === undefined) R.add(1, 'd', `The tree is empty, so ${x} becomes the root.`, ...show({}, i))
      while (t[at] !== undefined) {
        const less = x < t[at]
        if (at === 1) R.add(1, 'd', `Take ${x} to the root, ${t[1]}.`, ...show({ 1: 'a' }, i))
        R.add(2, 'b', `${x} is ${less ? `smaller than ${t[at]}: go left.` : `not smaller than ${t[at]}: go right.`}`, ...show({ [at]: 'o' }, i)); at = 2 * at + (less ? 0 : 1)
      }
      t[at] = x; R.add(3, 'a', `An empty spot. Plant ${x} here.`, ...show({ [at]: 'g' }, i))
    })
    const seen: HL = {}
    const read = (i: number) => { if (t[i] === undefined) return; read(2 * i); out.push(t[i]); R.add(4, 'c', `Nothing smaller is left under ${t[i]}. Pick it.`, ...show({ ...seen, [i]: 'a' }, v.length, { [out.length - 1]: 'g' })); seen[i] = 'g'; read(2 * i + 1) }
    read(1); R.add(4, 'c', 'Read from left to right, a search tree is always sorted.', ...show(seen, v.length, paint(range(0, out.length), 'g'))); return R.end(out)
  },
  216(v) { // three-way quick
    const R = new S(v)
    const go = (l: number, r: number) => {
      if (l > r) return
      if (l === r) { R.done.add(l); R.add(5, 'e', `${R.a[l]} is alone, so it is in place.`, R.bar({ [l]: 'g' })); return }
      const p = R.a[l]; let lt = l, i = l, gt = r
      const look = (hl: HL = {}) => R.bar({ ...paint(range(l, lt), 'b'), ...paint(range(lt, i), 'o'), ...paint(range(gt + 1, r + 1), 'r'), ...hl }, { win: [l, r], line: p, ptr: { lt, ...(i <= gt ? { i } : {}), gt: Math.max(gt, l) } })
      R.add(1, 'a', `The pivot value is ${p}. Blue is smaller, orange is the same, red is bigger.`, look())
      while (i <= gt) {
        const x = R.a[i]
        if (x < p) { R.add(2, 'b', `${x} is smaller than ${p}.`, look({ [i]: 'a' })); R.swap(lt++, i++); R.add(2, 'b', `${x} joins the left zone.`, look()) }
        else if (x > p) { R.add(4, 'd', `${x} is bigger than ${p}.`, look({ [i]: 'a' })); R.swap(i, gt--); R.add(4, 'd', `${x} joins the right zone. ${i <= gt ? `Now check ${R.a[i]}, which came back.` : ''}`.trim(), look()) }
        else { i++; R.add(3, 'c', `${x} is the same as the pivot. It stays in the middle.`, look()) }
      }
      range(lt, gt + 1).forEach(k => R.done.add(k))
      R.add(5, 'e', gt > lt ? `All ${gt - lt + 1} copies of ${p} are final in one go.` : `${p} is final. Sort the two outer zones.`, R.bar({}, { win: [l, r] })); go(l, lt - 1); go(gt + 1, r)
    }
    go(0, v.length - 1)
    return R.finish(5, 'e', 'All zones are finished. Sorted.')
  },
  217(v) { // cyclic
    const R = new S(v), n = v.length; let i = 0
    const chairs = (at: number) => arr(range(1, n + 1), { label: 'chairs', hl: { ...paint([...R.done], 'g'), [at]: 'o' } })
    while (i < n) {
      const x = R.a[i], home = x - 1
      if (x !== R.a[home]) {
        R.add(1, 'a', `${x} is on chair ${i + 1}. Its own chair is number ${x}.`, R.bar({ [i]: 'a', [home]: 'o' }, { ptr: { i, home } }), chairs(home)); R.swap(i, home); R.done.add(home)
        R.add(2, 'b', `Swap. ${x} is home for good.`, R.bar({ [home]: 'g', [i]: 'a' }, { ptr: { i } }), chairs(home))
      } else { R.done.add(i); R.add(3, 'c', `${x} is on chair ${x}. Move on.`, R.bar({}, { ptr: { i } }), chairs(i)); i++ }
    }
    return R.finish(3, 'd', 'Everyone is on the right chair.', arr(range(1, n + 1), { label: 'chairs', hl: paint(range(0, n), 'g') }))
  },
  218(v) { // pancake
    const R = new S(v), flip = (k: number) => { R.a = [...R.a.slice(0, k).reverse(), ...R.a.slice(k)] }
    for (let size = v.length; size > 1; size--) {
      const x = Math.max(...R.a.slice(0, size)), big = R.a.indexOf(x)
      if (big === size - 1 || R.a[size - 1] === x) { R.done.add(size - 1); R.add(1, 'a', `The biggest of the first ${size} is ${x}, and it is already at the end.`, R.bar({}, { win: [0, size - 1] })); continue }
      R.add(1, 'a', `The biggest of the first ${size} is ${x}.`, R.bar({ [big]: 'o' }, { win: [0, size - 1] }))
      if (big) { R.add(2, 'b', `Put the spatula under ${x} and flip ${big + 1} pancakes.`, R.bar({ ...paint(range(0, big), 'a'), [big]: 'o' }, { win: [0, big], up: range(0, big + 1) })); flip(big + 1) }
      R.add(2, 'b', `${x} is in front.`, R.bar({ 0: 'o' })); R.add(3, 'c', `Now flip all ${size}.`, R.bar({ ...paint(range(1, size), 'a'), 0: 'o' }, { win: [0, size - 1], up: range(0, size) }))
      flip(size); R.done.add(size - 1); R.add(3, 'c', `${x} landed at place ${size - 1}.`, R.bar())
      R.add(4, 'd', `${size - 1} ${size > 2 ? 'pancakes are' : 'pancake is'} left to sort.`, R.bar({}, { win: [0, size - 2] }))
    }
    return R.finish(4, 'd', 'Sorted with flips only.')
  },
  219(v) { // bitonic
    const R = new S(v), n = v.length; R.room = 2
    R.add(1, 'a', `${n} numbers. That is a power of two, so no filler is needed.`, R.bar())
    for (let block = 2; block <= n; block *= 2) for (let gap = block >> 1; gap > 0; gap >>= 1) {
      const at = range(0, n).filter(i => (i ^ gap) > i), up = (i: number) => (i & block) === 0, bad = at.filter(i => R.a[i] !== R.a[i ^ gap] && (R.a[i] > R.a[i ^ gap]) === up(i))
      const half: HL = Object.fromEntries(range(0, n).map(i => [i, up(i) ? 'b' : 'o'])), s = block === 2 ? 1 : gap === block / 2 ? (block === n ? 4 : 2) : 3
      R.add(s, 'bcd', block === 2 ? 'Neighbours. Blue pairs go up, orange pairs go down.' : gap === block / 2 ? `Blocks of ${block}: each goes up and then down. Compare across the block, ${gap} apart.` : `Same blocks, now ${gap} apart.`, R.bar(half, { cmp: at.map(i => R.cmp(i, i ^ gap, bad.includes(i))) }))
      bad.forEach(i => R.swap(i, i ^ gap)); R.add(s, 'e', bad.length ? `${bad.length} ${bad.length > 1 ? 'pairs swap at the same time' : 'pair swaps'}.` : 'No pair needs a swap.', R.bar({ ...half, ...Object.assign({}, ...bad.map(i => pair(i, i ^ gap))) }))
    }
    return R.finish(4, 'f', 'The last block covers everything, and it only goes up. Sorted.')
  },
  220(v) { // tim, runs of 4
    const R = new S(v), n = v.length, RUN = 4
    const runs = range(0, Math.ceil(n / RUN)), tones: Tone[] = ['b', 'o', 'a']
    R.add(1, 'a', `Cut the array into runs of ${RUN}. That makes ${runs.length}.`, R.bar(Object.assign({}, ...runs.map(k => paint(range(k * RUN, Math.min(n, k * RUN + RUN)), tones[k])))))
    for (let l = 0; l < n; l += RUN) { const r = Math.min(l + RUN, n) - 1; if (r > l) insertRun(R, l, r, 2, 'b'); R.add(2, 'b', `The run ${R.a.slice(l, r + 1).join(' ')} is sorted.`, R.bar(paint(range(l, r + 1), 'g'), { win: [l, r] })) }
    for (let size = RUN; size < n; size *= 2) {
      R.add(4, 'd', `Merge runs of ${size} with their neighbours.`, R.bar(Object.fromEntries(range(0, n).map(i => [i, tones[Math.floor(i / size) % 3]]))))
      for (let l = 0; l + size < n; l += 2 * size) merge(R, l, l + size - 1, Math.min(l + 2 * size, n) - 1, [3, 3, 3], ['c', 'c', 'c'])
    }
    return R.finish(4, 'd', 'One run is left, and it is the whole array.')
  },
  221(v) { // intro, small limits so that every tool appears
    const R = new S(v)
    const go = (l: number, r: number, depth: number) => {
      if (l > r) return
      if (r - l < 3) {
        if (l < r) { R.add(2, 'a', `Only ${r - l + 1} numbers here. Insertion sort is the best tool.`, R.bar(paint(range(l, r + 1), 'b'), { win: [l, r] })); insertRun(R, l, r, 2, 'a') }
        range(l, r + 1).forEach(k => R.done.add(k)); R.add(2, 'a', l < r ? 'This piece is done.' : `${R.a[l]} is alone, so it is done.`, R.bar(paint(range(l, r + 1), 'g'), { win: [l, r] })); return
      }
      if (!depth) {
        R.add(3, 'b', 'The split limit is used up. Switch to heap sort for this piece.', R.bar(paint(range(l, r + 1), 'o'), { win: [l, r] }))
        const h = R.a.slice(l, r + 1), sink = (i: number, size: number) => { for (; ;) { let b = i; for (const k of [2 * i + 1, 2 * i + 2]) if (k < size && h[k] > h[b]) b = k; if (b === i) return;[h[i], h[b]] = [h[b], h[i]]; i = b } }, put = () => h.forEach((x, k) => { R.a[l + k] = x })
        for (let i = (h.length >> 1) - 1; i >= 0; i--) sink(i, h.length)
        put(); R.add(3, 'b', `Build a max-heap. ${h[0]} is on top, at the front.`, R.bar({ ...paint(range(l, r + 1), 'b'), [l]: 'o' }, { win: [l, r] }))
        for (let e = h.length - 1; e > 0; e--) { const x = h[0];[h[0], h[e]] = [h[e], h[0]]; sink(0, e); put(); R.done.add(l + e); R.add(3, 'b', `${x} goes to the end. The heap repairs itself.`, R.bar({ ...paint(range(l, l + e), 'b'), [l]: 'o', [l + e]: 'g' }, { win: [l, r] })) }
        R.done.add(l); return
      }
      const m = l + ((r - l) >> 1), three = [R.a[l], R.a[m], R.a[r]]
      R.add(1, 'c', `Look at the first, middle and last: ${three.join(', ')}.`, R.bar({ [l]: 'a', [m]: 'a', [r]: 'a' }, { win: [l, r] }))
      if (R.a[m] < R.a[l]) R.swap(m, l); if (R.a[r] < R.a[l]) R.swap(r, l); if (R.a[m] < R.a[r]) R.swap(m, r)
      const p = R.a[r]; let i = l; R.add(1, 'c', `The middle value is ${p}. It becomes the pivot at the end.`, R.bar({ [r]: 'o' }, { win: [l, r], line: p }))
      for (let j = l; j < r; j++) {
        const small = R.a[j] < p, x = R.a[j]; if (small) R.swap(i++, j)
        R.add(1, 'd', small ? `${x} is smaller than ${p}: left zone.` : `${x} is not smaller than ${p}. Leave it.`, R.bar({ ...paint(range(l, i), 'b'), ...(small ? { [i - 1]: 'a' } : { [j]: 'x' }), [r]: 'o' }, { win: [l, r], line: p }))
      }
      R.swap(i, r); R.done.add(i); R.add(1, 'de', `${p} is final. One split is used up.`, R.bar(paint(range(l, i), 'b'), { win: [l, r] })); go(l, i - 1, depth - 1); go(i + 1, r, depth - 1)
    }
    go(0, v.length - 1, 1)
    return R.finish(4, 'e', 'Three sorts worked together. Every piece is done.', vars({ quick: 'splits', insertion: 'small pieces', heap: 'bad splits' }))
  },
}
