import { Rec, arr, bars, grid, iv, minHeap, paint, range, stack, vars, type Edge, type HL, type Panel, type Trace, type Val } from './kit.ts'

const bin = (x: number, w: number) => x.toString(2).padStart(w, '0')
const half = (l: number, r: number, n: number, m?: number): HL => ({ ...paint(range(0, l), 'x'), ...paint(range(r + 1, n), 'x'), ...(m === undefined ? {} : { [m]: 'a' }) })
type N = { t: Val; x: number; y: number }

/** All tilings of a 2 × n board, as pictures: equal letters are one tile. */
function tilings(n: number): string[][] {
  const out: string[][] = [], b = [Array(n).fill(''), Array(n).fill('')]
  const S = [[[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [-1, 1]]]
  const seen = new Set<string>()
  const go = (k: number) => {
    let r = -1, c = -1; for (let j = 0; j < n && r < 0; j++) for (let i = 0; i < 2; i++) if (!b[i][j]) { r = i; c = j; break }
    if (r < 0) { const key = b.map(x => x.join('')).join('/'); if (!seen.has(key)) { seen.add(key); out.push(b.map(x => x.join(''))) } return }
    for (const s of S) { const cs = s.map(([a, d]) => [r + a, c + d]); if (cs.some(([x, y]) => x < 0 || x > 1 || y < 0 || y >= n || b[x][y])) continue; cs.forEach(([x, y]) => b[x][y] = String.fromCharCode(65 + k)); go(k + 1); cs.forEach(([x, y]) => b[x][y] = '') }
  }
  go(0); return out
}

export const v3: Record<number, () => Trace> = {
  49() {
    const a = [3, 2, 1, 5, 6, 4], k = 2, R = new Rec(), h = minHeap()
    a.forEach((x, i) => {
      const A = arr(a, { hl: { ...paint(range(0, i), 'x'), [i]: 'a' } }); let m = 0
      h.push(x, j => { R.add(1, 'b', m++ ? `${x} is smaller than its parent, so it bubbles up.` : `Push ${x} at the bottom.`, A, h.panel(`min-heap, room for ${k}`, { [j]: 'a' })) })
      if (h.a.length > k) { const t = h.top; R.add(2, 'c', `${h.a.length} guests but only ${k} chairs. ${t} is the smallest and leaves.`, A, h.panel(`min-heap, room for ${k}`, { 0: 'r' })); h.pop(); R.add(2, 'c', 'The last one moves to the top and settles.', A, h.panel(`min-heap, room for ${k}`, { 0: 'g' })) }
    }); R.add(3, 'd', `The top is ${h.top}, the 2nd largest.`, arr(a), h.panel('min-heap', { 0: 'g' })); return R.end(h.top)
  },
  50() {
    const R = new Rec(), s: number[] = [], out: number[] = []; let nx = 1
    const P = (h: HL = {}, sh: HL = {}) => [arr([...range(nx, nx + 5), '…'], { label: 'never taken (starts at next)', noIdx: true, hl: h }), arr(s, { label: 'returned set', noIdx: true, hl: sh }), arr(out, { label: 'popped', noIdx: true })]
    const pop = () => { if (!s.length) { R.add(4, 'c', `No returns, so take ${nx} from the roll.`, ...P({ 0: 'g' })); out.push(nx++) } else { R.add(4, 'd', `The returns box has ${s[0]}, smaller than next. Take it.`, ...P({}, { 0: 'g' })); out.push(s.shift()!) } }
    const add = (x: number) => { if (x < nx) { s.push(x); s.sort((a, b) => a - b); R.add(2, 'e', `addBack(${x}): it was taken, so put it in the box.`, ...P({}, { [s.indexOf(x)]: 'a' })) } else R.add(1, 'e', `addBack(${x}): ${x} was never taken, so do nothing.`, ...P({ [x - nx]: 'x' })) }
    add(2); pop(); pop(); pop(); add(1); pop(); pop(); pop(); R.add(3, '', 'All done.', ...P()); return R.end(out)
  },
  51() {
    const a = [1, 3, 3, 2], b = [2, 1, 3, 4], k = 3, R = new Rec(), h = minHeap(), v = a.map((x, i) => [b[i], x]).sort((p, q) => q[0] - p[0] || q[1] - p[1]); let s = 0, best = 0
    const G = (i: number) => grid([v.map(x => x[0]), v.map(x => x[1])], { row: ['nums2', 'nums1'], hl: i < 0 ? {} : { [`0,${i}`]: 'o', [`1,${i}`]: 'a' } })
    R.add(1, 'a', 'Pairs sorted by multiplier, largest first.', G(-1)); v.forEach(([m, x], i) => {
      h.push(x); s += x; R.add(2, 'b', `Add ${x}. The sum is ${s}.`, G(i), h.panel('team (min-heap)', { [h.a.indexOf(x)]: 'a' }), vars({ sum: s, best }))
      if (h.a.length > k) { const t = h.top; R.add(3, 'c', `Too many. ${t} is the smallest and leaves.`, G(i), h.panel('team (min-heap)', { 0: 'r' }), vars({ sum: s, best })); h.pop(); s -= t }
      if (h.a.length === k) { best = Math.max(best, s * m); R.add(4, 'd', `Score: ${s} × ${m} = ${s * m}.`, G(i), h.panel('team (min-heap)'), vars({ sum: s, best })) }
    }); return R.end(best)
  },
  52() {
    const c = [17, 12, 10, 2, 7, 2, 11, 20, 8], K = 3, C = 4, R = new Rec(), L = minHeap(), G = minHeap(); let i = 0, j = 8, t = 0
    const P = (x: HL = {}, y: HL = {}) => [arr(c, { hl: { ...paint(range(0, i), 'b'), ...paint(range(j + 1, 9), 'o') }, ptr: i <= j ? { i, j } : {} }), L.panel('left door', x), G.panel('right door', y), vars({ total: t })]
    for (let k = 0; k < K; k++) {
      while (L.a.length < C && i <= j) L.push(c[i++]); while (G.a.length < C && i <= j) G.push(c[j--]); R.add(k ? 3 : 1, 'ab', k ? 'Refill the doors if anyone is still waiting.' : `The first ${C} go left and the last ${C} go right.`, ...P())
      const a = L.top ?? Infinity, b = G.top ?? Infinity, w = a <= b; R.add(2, w ? 'c' : 'd', `${a} against ${b}. ${a === b ? 'A tie goes left' : w ? 'Left is cheaper' : 'Right is cheaper'}. Hire for ${Math.min(a, b)}.`, ...P({ 0: w ? 'g' : 'a' }, { 0: w ? 'a' : 'g' })); t += w ? L.pop() : G.pop()
    } R.add(4, '', `${K} workers hired for ${t}.`, ...P()); return R.end(t)
  },
  53() {
    const n = 10, pick = 6, a = range(1, 11), R = new Rec(); let l = 1, r = n
    while (l <= r) {
      const m = l + ((r - l) >> 1); R.add(1, 'a', `Guess the middle: ${m}.`, arr(a, { noIdx: true, hl: half(l - 1, r - 1, n, m - 1), ptr: { l: l - 1, mid: m - 1, r: r - 1 } }))
      if (m === pick) { R.add(4, 'b', `Correct, it is ${m}!`, arr(a, { noIdx: true, hl: { ...half(l - 1, r - 1, n), [m - 1]: 'g' } })); return R.end(m) }
      if (pick < m) { r = m - 1; R.add(2, 'c', `${m} is too high. The right half goes dark.`, arr(a, { noIdx: true, hl: half(l - 1, r - 1, n), ptr: { l: l - 1, r: r - 1 } })) } else { l = m + 1; R.add(3, 'd', `${m} is too low. The left half goes dark.`, arr(a, { noIdx: true, hl: half(l - 1, r - 1, n), ptr: { l: l - 1, r: r - 1 } })) }
    } return R.end(-1)
  },
  54() {
    const S = [5, 1, 3], p = [1, 2, 3, 4, 5], T = 7, R = new Rec(), ans: number[] = []
    S.forEach((s, q) => {
      let l = 0, r = 5; const P = (h: HL, ptr = {}) => [arr(S, { label: 'spells', noIdx: true, hl: { [q]: 'a' } }), arr(p, { label: 'potions', hl: h, ptr }), arr(ans, { label: 'ans', noIdx: true })]; R.add(1, 'a', `Spell ${s}. It needs ${s} × potion ≥ ${T}.`, ...P({}))
      while (l < r) { const m = (l + r) >> 1, ok = s * p[m] >= T; R.add(2, ok ? 'b' : 'c', `${s} × ${p[m]} = ${s * p[m]}. ${ok ? 'Works, look further left.' : 'Too weak, go right.'}`, ...P({ ...half(l, r - 1, 5), [m]: ok ? 'g' : 'r' }, { l, mid: m, ...(r < 5 ? { r } : {}) })); ok ? r = m : l = m + 1 }
      ans.push(5 - l); R.add(3, 'd', l < 5 ? `Everything from index ${l} works: ${5 - l} potions.` : 'No potion is strong enough: 0.', ...P(paint(range(l, 5), 'g')))
    }); return R.end(ans)
  },
  55() {
    const a = [1, 2, 1, 3, 5, 6, 4], R = new Rec(); let l = 0, r = 6
    while (l < r) { const m = (l + r) >> 1, up = a[m] < a[m + 1]; R.add(1, '', `Look at ${a[m]} and its right neighbour ${a[m + 1]}.`, bars(a, { ptr: { l, mid: m, r }, hl: { ...half(l, r, 7, m), [m + 1]: 'b' } })); up ? l = m + 1 : r = m; R.add(up ? 2 : 3, up ? 'a' : 'b', up ? 'Uphill. A peak must be on the right.' : 'Downhill. Keep mid and the left side.', bars(a, { ptr: { l, r }, hl: half(l, r, 7) })) }
    R.add(4, 'c', `They met at index ${l}. ${a[l]} is a peak.`, bars(a, { ptr: { peak: l }, hl: { [l]: 'g' } })); return R.end(l)
  },
  56() {
    const p = [3, 6, 7, 11], h = 8, R = new Rec(); let l = 1, r = 11; const S = range(1, 12), H = (m?: number, t: 'a' | 'g' | 'r' = 'a'): HL => ({ ...half(l - 1, r - 1, 11), ...(m ? { [m - 1]: t } : {}) })
    R.add(1, 'a', 'Speeds from 1 to 11, the largest pile.', arr(S, { label: 'speed', noIdx: true }), bars(p, { label: 'piles' }))
    while (l < r) { const k = (l + r) >> 1, e = p.map(x => Math.ceil(x / k)), t = e.reduce((x, y) => x + y); R.add(2, 'b', `Speed ${k}: ${e.join(' + ')} = ${t} hours.`, arr(S, { label: 'speed', noIdx: true, hl: H(k) }), bars(p, { label: 'piles', line: k }), arr(e, { label: 'hours per pile', noIdx: true }), vars({ hours: t, limit: h })); const ok = t <= h; ok ? r = k : l = k + 1; R.add(3, ok ? 'c' : 'd', ok ? 'In time. Try slower speeds.' : 'Too slow. Only faster speeds remain.', arr(S, { label: 'speed', noIdx: true, hl: H() }), bars(p, { label: 'piles' }), vars({ hours: t, limit: h })) }
    R.add(3, 'e', `The slowest speed that works is ${l}.`, arr(S, { label: 'speed', noIdx: true, hl: { [l - 1]: 'g' } }), bars(p, { label: 'piles', line: l })); return R.end(l)
  },
  57() {
    const K = ['abc', 'def'], R = new Rec(), ans: string[] = [], n: N[] = [{ t: '•', x: 4, y: 0 }], e: Edge[] = []; const at: Record<string, number> = { '': 0 }
      ;[...K[0]].forEach((a, i) => { at[a] = n.push({ t: a, x: 1 + 3 * i, y: 1 }) - 1; e.push([0, at[a]]) });[...K[0]].forEach((a, i) => [...K[1]].forEach((b, j) => { at[a + b] = n.push({ t: b, x: 3 * i + j, y: 2 }) - 1; e.push([at[a], at[a + b]]) }))
    const hl: HL = {}, P = (cur: string) => [{ k: 'graph' as const, n, e, hl }, vars({ cur: `"${cur}"` }), arr(ans, { label: 'ans', noIdx: true })] as Panel[]; hl[0] = 'a'; R.add(1, '', 'Digits 2 and 3: letters abc, then def.', ...P(''))
    const go = (i: number, cur: string) => { if (i === 2) { ans.push(cur); hl[at[cur]] = 'g'; R.add(1, 'a', `Both digits are used. Save "${cur}".`, ...P(cur)); return } for (const c of K[i]) { const w = cur + c; hl[at[w]] = 'a'; if (!i) R.add(2, 'bc', `Choose "${c}" and go deeper.`, ...P(w)); go(i + 1, w); if (!i) { hl[at[w]] = 'x'; R.add(3, 'd', `Remove "${c}" and try the next letter.`, ...P(cur)) } } }; go(0, ''); return R.end(ans)
  },
  58() {
    const K = 3, S = 9, R = new Rec(), ans: number[][] = [], cur: number[] = []; const P = (t: HL = {}) => [arr(range(1, 10), { noIdx: true, label: 'digits', hl: { ...paint(cur.map(x => x - 1), 'a'), ...t } }), stack('cur', cur), vars({ left: S - cur.reduce((x, y) => x + y, 0) }), arr(ans.map(a => a.join('+')), { label: 'found', noIdx: true })]
    const go = (st: number, left: number) => { if (cur.length === K) { if (!left) { ans.push([...cur]); R.add(1, 'a', `${cur.join(' + ')} = ${S}. Save it.`, ...P(paint(cur.map(x => x - 1), 'g'))) } else R.add(1, 'a', `Three numbers, but ${left} is left over. No.`, ...P(paint(cur.map(x => x - 1), 'r'))); return } for (let x = st; x <= 9 && x <= left; x++) { cur.push(x); if (cur.length < K) R.add(2, 'bcd', `Choose ${x}. Next numbers must be bigger.`, ...P()); go(x + 1, left - x); cur.pop(); if (cur.length < K - 1) R.add(3, 'e', `Undo ${x}.`, ...P()) } }; go(1, S); return R.end(ans)
  },
  59() {
    const R = new Rec(), q = [0, 1, 1]; let [a, b, c] = q; R.add(1, 'a', 'The first three values are given.', arr(q, { label: 'T', win: [0, 2] }), vars({ a, b, c }))
    for (let i = 0; i < 4; i++) { const n = a + b + c; q.push(n); R.add(2, 'b', `${a} + ${b} + ${c} = ${n}.`, arr(q, { label: 'T', win: [i, i + 2], hl: { [i + 3]: 'g' } }), vars({ a, b, c }));[a, b, c] = [b, c, n]; R.add(3, 'cd', `Slide. a now holds T${i + 1}.`, arr(q, { label: 'T', win: [i + 1, i + 3], ptr: { a: i + 1 } }), vars({ a, b, c })) } R.add(4, 'd', `After 4 slides, a = ${a}.`, arr(q, { label: 'T', hl: { 4: 'g' } }), vars({ a })); return R.end(a)
  },
  60() {
    const c = [10, 15, 20], R = new Rec(), d: Val[] = [10, 15]; let a = 10, b = 15; R.add(1, 'a', 'Standing on stair 0 or 1 costs its own price.', bars(c, { label: 'cost' }), arr(d, { label: 'cheapest total', hl: { 0: 'b', 1: 'b' } }))
    for (let i = 2; i < 3; i++) { const n = c[i] + Math.min(a, b); d.push(n); R.add(2, 'b', `Stair ${i}: ${c[i]} + min(${a}, ${b}) = ${n}.`, bars(c, { label: 'cost', hl: { [i]: 'a' } }), arr(d, { label: 'cheapest total', hl: { [a < b ? i - 2 : i - 1]: 'b', [i]: 'g' } })); a = b; b = n } const m = Math.min(a, b)
    R.add(3, 'd', `From the last two stairs, ${m} is cheaper. Jump to the top.`, bars(c, { label: 'cost' }), arr([...d, 'top'], { label: 'cheapest total', hl: { [d.indexOf(m)]: 'g', 3: 'o' } })); return R.end(m)
  },
  61() {
    const a = [2, 7, 9, 3, 1], R = new Rec(); let t = 0, o = 0; const d: Val[] = []
    a.forEach((m, i) => { const rob = t + m, best = Math.max(rob, o), y = rob > o; R.add(y ? 1 : 2, 'b', `Rob: ${t} + ${m} = ${rob}. Skip: ${o}. ${y ? 'Rob it.' : 'Skip it.'}`, arr(a, { label: 'houses', hl: { ...(i ? { [i - 1]: 'x' } : {}), [i]: y ? 'g' : 'r' } }), vars({ twoAgo: t, oneAgo: o })); d.push(best); t = o; o = best; R.add(3, 'c', `The best total so far is ${best}. Slide.`, arr(a, { label: 'houses', ptr: { here: i } }), arr(d, { label: 'best so far', hl: { [i]: 'g' } }), vars({ twoAgo: t, oneAgo: o })) }); R.add(3, 'd', `Houses 2, 9 and 1 give ${o}.`, arr(a, { label: 'houses', hl: paint([0, 2, 4], 'g') }), vars({ best: o })); return R.end(o)
  },
  62() {
    const R = new Rec(), d = [1, 1, 2]; const T = (n: number) => ({ k: 'tiles' as const, boards: tilings(n), label: `all tilings of 2 × ${n}` })
    R.add(1, 'a', 'Width 1: one way, a standing domino.', T(1), arr(d.slice(0, 2), { label: 'dp', hl: { 1: 'g' } })); R.add(1, 'a', 'Width 2: two ways.', T(2), arr(d, { label: 'dp', hl: { 2: 'g' } }))
    d.push(2 * d[2] + d[0]); R.add(2, 'b', '2 × dp[2] + dp[0] = 2 × 2 + 1 = 5.', arr(d, { label: 'dp', hl: { 2: 'b', 0: 'o', 3: 'g' } }), vars({ '2 × last': 4, '+ three back': 1 })); R.add(2, 'b', 'Count them: five ways, two of them with L-shapes.', T(3), arr(d, { label: 'dp', hl: { 3: 'g' } })); R.add(3, 'bc', 'For large n, take the modulo so the numbers stay small.', arr(d, { label: 'dp', hl: { 3: 'g' } }), vars({ MOD: '10⁹ + 7' })); if (tilings(3).length !== d[3] || tilings(4).length !== 2 * d[3] + d[1]) throw Error('tilings'); return R.end(d[3])
  },
  63() {
    const m = 3, n = 7, d: Val[][] = Array.from({ length: m }, (_, r) => Array.from({ length: n }, (_, c) => r && c ? '' : 1)), R = new Rec(); const E: HL = {}; d.forEach((r, i) => r.forEach((v, j) => { if (v) E[`${i},${j}`] = 'b' })); R.add(1, 'a', 'Along the edges there is only one way.', grid(d, { hl: E }))
    for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) { d[r][c] = +d[r - 1][c] + +d[r][c - 1]; R.add(2, 'b', `${d[r - 1][c]} from above + ${d[r][c - 1]} from the left = ${d[r][c]}.`, grid(d, { hl: { [`${r - 1},${c}`]: 'b', [`${r},${c - 1}`]: 'o', [`${r},${c}`]: 'g' } })) } R.add(3, 'c', `${d[2][6]} paths reach the corner.`, grid(d, { hl: { '2,6': 'g' } })); return R.end(d[2][6])
  },
  64() {
    const a = 'abcde', b = 'ace', R = new Rec(), d: Val[][] = Array.from({ length: 6 }, (_, i) => Array.from({ length: 4 }, (_, j) => i && j ? '' : 0)); const G = (hl: HL) => grid(d, { row: ['""', ...a], col: ['""', ...b], hl }); R.add(1, 'a', 'Row 0 and column 0 stand for an empty word.', G({}))
    for (let i = 1; i <= 5; i++) for (let j = 1; j <= 3; j++) { const k = `${i},${j}`; if (a[i - 1] === b[j - 1]) { d[i][j] = +d[i - 1][j - 1] + 1; R.add(2, 'b', `"${a[i - 1]}" matches. Diagonal ${d[i - 1][j - 1]} + 1 = ${d[i][j]}.`, G({ [`${i - 1},${j - 1}`]: 'o', [k]: 'g' })) } else { d[i][j] = Math.max(+d[i - 1][j], +d[i][j - 1]); R.add(3, 'c', `"${a[i - 1]}" and "${b[j - 1]}" differ. Take the best neighbour: ${d[i][j]}.`, G({ [`${i - 1},${j}`]: 'b', [`${i},${j - 1}`]: 'b', [k]: 'a' })) } } R.add(4, 'd', `The longest common subsequence has ${d[5][3]} letters.`, G({ '5,3': 'g' })); return R.end(d[5][3])
  },
  65() {
    const p = [1, 3, 2, 8, 4, 9], f = 2, R = new Rec(); let c = 0, h = -1; R.add(1, 'a', 'Day 0: cash 0, or buy and hold at −1.', bars(p, { label: 'prices', hl: { 0: 'a' } }), vars({ cash: c, hold: h, fee: f }))
    p.forEach((x, i) => { const s = h + x - f, u = s > c; const nc = Math.max(c, s); const by = nc - x, w = by > h; const old = { c, h }; c = nc; h = Math.max(h, by); R.add(u ? 3 : 1, 'b', u ? `Sell at ${x}: ${old.h} + ${x} − ${f} = ${s}. Better cash!` : `Selling at ${x} gives ${s}. Keep cash ${c}.`, bars(p, { label: 'prices', hl: { [i]: u ? 'g' : 'a' } }), vars({ cash: c, hold: old.h, fee: f })); if (w) R.add(2, 'c', `Buy at ${x}: ${c} − ${x} = ${by}. Better hold!`, bars(p, { label: 'prices', hl: { [i]: 'o' } }), vars({ cash: c, hold: h, fee: f })) }); R.add(1, 'd', `The best profit is ${c}.`, bars(p, { label: 'prices' }), vars({ cash: c })); return R.end(c)
  },
  66() {
    const a = 'horse', b = 'ros', R = new Rec(), d: Val[][] = Array.from({ length: 6 }, (_, i) => Array.from({ length: 4 }, (_, j) => i && j ? '' : i + j)); const G = (hl: HL) => grid(d, { row: ['""', ...a], col: ['""', ...b], hl }); R.add(1, 'ab', 'From or to an empty word, the cost is the length.', G({ ...Object.fromEntries(range(0, 6).map(i => [`${i},0`, 'b'])), ...Object.fromEntries(range(0, 4).map(i => [`0,${i}`, 'b'])) }))
    for (let i = 1; i <= 5; i++) for (let j = 1; j <= 3; j++) { const k = `${i},${j}`, x = +d[i - 1][j - 1], y = +d[i - 1][j], z = +d[i][j - 1]; if (a[i - 1] === b[j - 1]) { d[i][j] = x; R.add(2, 'c', `"${a[i - 1]}" is the same. Copy the diagonal ${x} for free.`, G({ [`${i - 1},${j - 1}`]: 'o', [k]: 'g' })) } else { d[i][j] = 1 + Math.min(x, y, z); R.add(3, 'd', `1 + min(replace ${x}, delete ${y}, insert ${z}) = ${d[i][j]}.`, G({ [`${i - 1},${j - 1}`]: 'o', [`${i - 1},${j}`]: 'b', [`${i},${j - 1}`]: 'b', [k]: 'a' })) } } R.add(3, 'e', `horse becomes ros in ${d[5][3]} edits.`, G({ '5,3': 'g' })); return R.end(d[5][3])
  },
  67() {
    const n = 5, R = new Rec(), a = [0]; const G = (i: number, hl: HL) => grid(range(0, i + 1).map(x => [...bin(x, 3)]), { row: range(0, i + 1), hl, label: 'binary' }); R.add(1, 'a', '0 has no 1s.', G(0, {}), arr(a, { label: 'ans', hl: { 0: 'g' } }))
    for (let i = 1; i <= n; i++) { const h = i >> 1; R.add(2, 'b', `Half of ${i} is ${h}. It has ${a[h]} one${a[h] === 1 ? '' : 's'}.`, G(i, { ...Object.fromEntries([0, 1, 2].map(c => [`${h},${c}`, 'b'])), [`${i},0`]: 'b', [`${i},1`]: 'b', [`${i},2`]: 'o' }), arr(a, { label: 'ans', hl: { [h]: 'b' } })); a.push(a[h] + i % 2); R.add(3, 'b', `${a[h]} + last bit ${i % 2} = ${a[i]}.`, G(i, { [`${i},2`]: 'o' }), arr(a, { label: 'ans', hl: { [i]: 'g' } })) } return R.end(a)
  },
  68() {
    const a = [4, 1, 2, 1, 2], R = new Rec(); let x = 0; const seen: number[] = []; R.add(1, 'a', 'Start with 0.', arr(a), grid([[...bin(0, 3)]], { row: ['ans'] }))
    a.forEach((v, i) => { const o = x; x ^= v; const t = seen.includes(v); seen.push(v); R.add(t ? 3 : 2, 'b', `${o} xor ${v} = ${x}.${t ? ` The two ${v}s cancel.` : ''}`, arr(a, { hl: { ...(t ? { [a.indexOf(v)]: 'x' } : {}), [i]: t ? 'x' : 'a' } }), grid([[...bin(o, 3)], [...bin(v, 3)], [...bin(x, 3)]], { row: ['before', `xor ${v}`, 'ans'], hl: Object.fromEntries([0, 1, 2].map(c => [`2,${c}`, bin(x, 3)[c] === '1' ? 'g' : undefined])) })) }); R.add(3, 'c', `Only ${x} has no twin.`, arr(a, { hl: { ...paint([1, 2, 3, 4], 'x'), 0: 'g' } })); return R.end(x)
  },
  69() {
    const [a, b, c] = [2, 6, 5], R = new Rec(), w = 3; let f = 0; const A = [bin(a, w), bin(b, w), bin(c, w)].map(x => [...x]); const G = (col: number, hl: HL = {}) => grid(A, { row: [`a = ${a}`, `b = ${b}`, `c = ${c}`], hl: { ...Object.fromEntries([0, 1, 2].map(r => [`${r},${col}`, 'a'])), ...hl } })
    for (let k = 0; k < w; k++) { const j = w - 1 - k, x = +A[0][j], y = +A[1][j], z = +A[2][j]; R.add(1, 'a', `Bits: a = ${x}, b = ${y}, c = ${z}.`, G(j), vars({ flips: f })); const add = z ? +(!x && !y) : x + y; f += add; R.add(z ? 2 : 3, z ? 'b' : 'c', z ? (add ? 'We need a 1 and both are 0. Flip one.' : 'We need a 1 and already have one. Free.') : add ? `We need 0. Flip ${add === 2 ? 'both 1s' : 'the 1'}.` : 'We need 0 and have 0. Free.', G(j, { [`0,${j}`]: add && (z || x) ? 'r' : 'g', [`1,${j}`]: add && !z && y ? 'r' : 'g' }), vars({ flips: f })); if (k < w - 1) R.add(4, 'd', 'Shift to the next bit.', G(j - 1), vars({ flips: f })) } return R.end(f)
  },
  70() {
    const R = new Rec(), n: N[] = [{ t: '•', x: 0, y: 0 }], e: Edge[] = [], end = new Set<number>(), kid: Record<string, number> = {}, out: boolean[] = []; const P = (hl: HL = {}) => [{ k: 'graph' as const, n, e, hl: { ...paint([...end], 'g'), ...hl }, tag: Object.fromEntries([...end].map(i => [i, 'end'])), label: 'trie' }, arr(out.map(String), { label: 'answers', noIdx: true })] as Panel[]
    R.add(1, 'a', 'An empty root node.', ...P()); const ins = (w: string) => { let u = 0; for (const c of w) { const k = u + c; const nw = !(k in kid); if (nw) { kid[k] = n.push({ t: c, x: n.length, y: 0 }) - 1; e.push([u, kid[k], { dir: true }]) } u = kid[k]; R.add(2, 'd', nw ? `insert "${w}": grow a branch for "${c}".` : `insert "${w}": "${c}" is already there.`, ...P({ [u]: 'a' })) } end.add(u); R.add(2, 'e', `Plant the end flag for "${w}".`, ...P({ [u]: 'g' })) }
    const look = (w: string, pre: boolean) => { let u = 0; const path: number[] = [0]; for (const c of w) { u = kid[u + c]; if (u === undefined) break; path.push(u) } const ok = u !== undefined && (pre || end.has(u)); out.push(ok); R.add(pre ? 4 : 3, pre ? 'g' : 'f', `${pre ? 'startsWith' : 'search'}("${w}"): ${pre ? 'the path exists, so true.' : ok ? 'the path ends at a flag, so true.' : 'the path exists but has no flag, so false.'}`, ...P(paint(path, ok ? 'b' : 'r'))) }
    ins('apple'); look('apple', false); look('app', false); look('app', true); ins('app'); look('app', false); return R.end(out)
  },
  71() {
    const p = ['mobile', 'mouse', 'moneypot', 'monitor', 'mousepad'], w = 'mouse', R = new Rec(), n: number[] = []; R.add(1, '', 'The shelf before sorting.', arr(p, { noIdx: true })); p.sort(); R.add(1, 'a', 'Sorted. Words with the same start are together.', arr(p)); let x = ''
    for (const c of w) { x += c; let i = p.findIndex(q => q >= x); if (i < 0) i = p.length; R.add(2, 'b', `Typed "${x}".`, arr(x, { label: 'prefix', noIdx: true, hl: { [x.length - 1]: 'a' } }), arr(p)); R.add(3, 'c', `The first word not smaller than "${x}" is at ${i}.`, arr(x, { label: 'prefix', noIdx: true }), arr(p, { ptr: { i }, hl: { [i]: 'b' } })); const f = range(i, Math.min(i + 3, 5)).filter(j => p[j].startsWith(x)); n.push(f.length); R.add(4, 'de', `Suggest ${f.map(j => p[j]).join(', ')}.`, arr(x, { label: 'prefix', noIdx: true }), arr(p, { win: [i, Math.min(i + 2, 4)], hl: paint(f, 'g') })) } return R.end(n.join(' + ') + ' suggestions')
  },
  72() {
    const v: [number, number][] = [[1, 2], [2, 3], [3, 4], [1, 3]], R = new Rec(), hl: HL = {}; let end = -Infinity, rm = 0; R.add(1, '', 'Four intervals on a line.', iv(v)); v.sort((a, b) => a[1] - b[1]); R.add(1, 'a', 'Sorted by where they end.', iv(v))
    v.forEach((x, i) => { const ok = x[0] >= end; R.add(ok ? 2 : 3, ok ? 'b' : 'c', ok ? (end === -Infinity ? `[${x}] ends first. Keep it.` : `[${x}] starts at ${x[0]}, not before ${end}. Keep it.`) : `[${x}] starts at ${x[0]}, before ${end}. Remove it.`, iv(v, { hl: { ...hl, [i]: ok ? 'g' : 'r' }, at: end === -Infinity ? null : end }), vars({ removed: ok ? rm : rm + 1 })); hl[i] = ok ? 'g' : 'x'; if (ok) end = x[1]; else rm++ }); R.add(3, '', `Removed ${rm}, and nothing overlaps now.`, iv(v, { hl }), vars({ removed: rm })); return R.end(rm)
  },
  73() {
    const v: [number, number][] = [[10, 16], [2, 8], [1, 6], [7, 12]], R = new Rec(), hl: HL = {}; v.sort((a, b) => a[1] - b[1]); R.add(1, 'a', 'Balloons sorted by right edge.', iv(v)); let n = 1, at = v[0][1]; R.add(2, 'b', `First arrow at ${at}, the right edge of the first balloon.`, iv(v, { at, hl: { 0: 'a' } }), vars({ arrows: n }))
    v.forEach((x, i) => { if (x[0] > at) { n++; at = x[1]; hl[i] = 'o'; R.add(3, 'cd', `[${x}] starts after the arrow. New arrow at ${at}.`, iv(v, { at, hl }), vars({ arrows: n })) } hl[i] = 'g'; R.add(3, 'c', `[${x}] is hit by the arrow at ${at}. Pop!`, iv(v, { at, hl }), vars({ arrows: n })) }); return R.end(n)
  },
  74() {
    const t = [73, 74, 75, 71, 69, 72, 76, 73], R = new Rec(), ans = t.map(() => 0), st: number[] = []; const P = (i: number, h: HL = {}, sh: HL = {}) => [bars(t, { ptr: { today: i }, hl: { ...paint(st, 'b'), [i]: 'o', ...h } }), stack('waiting days', st.map(d => `day ${d}: ${t[d]}°`), sh), arr(ans, { label: 'ans' })]
    t.forEach((x, i) => { while (st.length && t[st.at(-1)!] < x) { const d = st.at(-1)!; ans[d] = i - d; R.add(2, 'bc', `${x}° is warmer than ${t[d]}°. Day ${d} waited ${i - d}.`, ...P(i, { [d]: 'g' }, { [st.length - 1]: 'g' })); st.pop() } st.push(i); R.add(3, 'd', `Day ${i} starts waiting.`, ...P(i, {}, { [st.length - 1]: 'a' })) }); R.add(1, 'a', 'Days still in the stack never get warmer: 0.', bars(t), stack('waiting days', st.map(d => `day ${d}: ${t[d]}°`), paint(range(0, st.length), 'x')), arr(ans, { label: 'ans', hl: paint(range(0, 8), 'g') })); return R.end(ans)
  },
  75() {
    const p = [100, 80, 60, 70, 60, 75, 85], R = new Rec(), st: number[][] = [], ans: number[] = []; const S = (h: HL = {}) => stack('price (span)', st.map(x => `${x[0]} (${x[1]})`), h)
    p.forEach((x, i) => { let s = 1; const B = () => bars(p, { ptr: { today: i }, hl: { ...paint(range(i + 1, 7), 'x'), ...paint(range(i - s + 1, i), 'g'), [i]: 'o' } }); R.add(1, 'a', `Price ${x}. Span starts at 1.`, B(), S(), vars({ span: s })); while (st.length && st.at(-1)![0] <= x) { const [q, w] = st.at(-1)!; s += w; R.add(2, 'bc', `${q} is not higher. Swallow its span of ${w}.`, B(), S({ [st.length - 1]: 'r' }), vars({ span: s })); st.pop() } st.push([x, s]); ans.push(s); R.add(3, 'd', `Push ${x} with span ${s}.`, B(), S({ [st.length - 1]: 'g' }), arr(ans, { label: 'answers', noIdx: true, hl: { [i]: 'g' } })) }); return R.end(ans)
  },
}

