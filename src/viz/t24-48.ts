import { Rec, arr, grid, lc, list, map, paint, queue, range, stack, tree, vars, type Edge, type HL, type Panel, type Trace, type Val } from './kit.ts'

const chain = (n: number) => range(1, n + 1).map(i => i === n ? -1 : i)
const walk = (v: Val[], next: number[], h: number) => { const o: Val[] = []; while (h >= 0) { o.push(v[h]); h = next[h] } return o }
type G = { t: Val; x: number; y: number }[]

export const v2: Record<number, () => Trace> = {
  24() {
    const s = 'leet**cod*e', R = new Rec(); let a: string[] = []
      ;[...s].forEach((c, i) => {
        if (c === '*') { const x = a.pop(); R.add(3, 'b', `Star! Delete "${x}".`, arr(s, { ptr: { c: i }, hl: { [i]: 'r' } }), stack('ans (stack)', a)) }
        else { a = [...a, c]; R.add(2, 'c', `Push "${c}".`, arr(s, { ptr: { c: i }, hl: { [i]: 'a' } }), stack('ans (stack)', a, { [a.length - 1]: 'g' })) }
      })
    R.add(1, 'd', `What is left: ${a.join('')}`, arr(a, { label: 'ans', noIdx: true, hl: paint(range(0, a.length), 'g') })); return R.end(a.join(''))
  },
  25() {
    const a = [5, 2, -4, 7, -7], R = new Rec(), st: number[] = []
    a.forEach((x, i) => {
      const A = (t: 'a' | 'r' | 'g') => arr(a.map(v => v > 0 ? `${v}→` : `←${-v}`), { ptr: { a: i }, hl: { [i]: t } }); let alive = true
      R.add(1, 'a', `A rock of size ${Math.abs(x)} flies ${x > 0 ? 'right' : 'left'}.`, A('a'), stack('stack', st))
      while (alive && x < 0 && st.length && st.at(-1)! > 0) {
        const t = st.at(-1)!
        if (t < -x) { R.add(2, 'b', `${t} is smaller. It explodes.`, A('a'), stack('stack', st, { [st.length - 1]: 'r' })); st.pop() }
        else { alive = false; R.add(t === -x ? 3 : 2, 'cd', t === -x ? 'Same size. Both explode.' : `${t} is bigger than ${-x}, so the new rock explodes.`, A('r'), stack('stack', st, { [st.length - 1]: t === -x ? 'r' : 'g' })); if (t === -x) st.pop() }
      }
      if (alive) { st.push(x); R.add(4, 'e', 'Nothing stops it. Push.', A('g'), stack('stack', st, { [st.length - 1]: 'g' })) }
    })
    R.add(4, '', `Survivors: ${st.join(', ')}`, stack('stack', st, paint(range(0, st.length), 'g'))); return R.end(st)
  },
  26() {
    const s = '3[a2[c]]', R = new Rec(), cn: number[] = [], sv: string[] = []; let cur = '', num = 0
      ;[...s].forEach((c, i) => {
        const P = (t: 'a' | 'g' | 'o' = 'a'): Panel[] => [arr(s, { ptr: { c: i }, hl: { [i]: t } }), stack('counts', cn), stack('saved', sv.map(x => `"${x}"`)), vars({ num, cur: `"${cur}"` })]
        if (/\d/.test(c)) { num = num * 10 + +c; R.add(1, 'a', `Build the number: ${num}.`, ...P()) }
        else if (c === '[') { cn.push(num); sv.push(cur); num = 0; cur = ''; R.add(2, 'b', `Save ${cn.at(-1)} and "${sv.at(-1)}", then start fresh.`, ...P('o')) }
        else if (c === ']') { const k = cn.pop()!, w = sv.pop()!, old = cur; cur = w + old.repeat(k); R.add(3, 'cd', `"${w}" + "${old}" × ${k} = "${cur}"`, ...P('g')) }
        else { cur += c; R.add(4, 'e', `Add the letter "${c}".`, ...P()) }
      })
    R.add(3, '', `Decoded: ${cur}`, arr(cur, { noIdx: true, hl: paint(range(0, cur.length), 'g') })); return R.end(cur)
  },
  27() {
    const T = [1, 100, 3001, 3002], R = new Rec(), q: number[] = [], out: number[] = []
    T.forEach((t, i) => {
      q.push(t); R.add(1, 'a', `ping(${t}) joins at the back.`, arr(T, { label: 'pings', noIdx: true, hl: { [i]: 'a' } }), queue('queue', q, { [q.length - 1]: 'a' }), vars({ 'oldest allowed': t - 3000 }))
      while (q[0] < t - 3000) { R.add(2, 'b', `${q[0]} is older than ${t - 3000}. It leaves.`, arr(T, { label: 'pings', noIdx: true, hl: { [i]: 'a' } }), queue('queue', q, { 0: 'r' }), vars({ 'oldest allowed': t - 3000 })); q.shift() }
      out.push(q.length); R.add(3, 'c', `${q.length} recent call${q.length > 1 ? 's' : ''}.`, arr(T, { label: 'pings', noIdx: true, hl: { [i]: 'a' } }), queue('queue', q, paint(range(0, q.length), 'g')), arr(out, { label: 'answers', noIdx: true, hl: { [i]: 'g' } }))
    }); return R.end(out)
  },
  28() {
    const s = 'RDD', n = 3, R = new Rec(), r: number[] = [], d: number[] = []
      ;[...s].forEach((c, i) => (c === 'R' ? r : d).push(i))
    R.add(1, 'a', 'Each party queues its positions.', arr(s, { hl: { 0: 'g', 1: 'r', 2: 'r' } }), queue('Radiant', r), queue('Dire', d))
    while (r.length && d.length) {
      const a = r[0], b = d[0], w = a < b
      R.add(2, 'b', `Position ${Math.min(a, b)} acts first, so ${w ? 'Radiant' : 'Dire'} bans the other.`, queue('Radiant', r, { 0: w ? 'g' : 'r' }), queue('Dire', d, { 0: w ? 'r' : 'g' })); r.shift(); d.shift(); (w ? r : d).push((w ? a : b) + n)
      R.add(3, w ? 'c' : 'd', `The winner rejoins as ${(w ? a : b) + n}.`, queue('Radiant', r, w ? { [r.length - 1]: 'a' } : {}), queue('Dire', d, w ? {} : { [d.length - 1]: 'a' }))
    }
    const ans = r.length ? 'Radiant' : 'Dire'; R.add(4, 'e', `Only ${ans} is left.`, queue('Radiant', r), queue('Dire', d, paint(range(0, d.length), 'g'))); return R.end(ans)
  },
  29() {
    const v = [1, 3, 4, 7, 1, 2, 6], nx = chain(7), R = new Rec(); let s = 0, f = 2
    R.add(1, 'a', 'More than one node, so there is a middle to remove.', list(v, nx))
    R.add(2, 'b', 'The rabbit (fast) starts two nodes ahead.', list(v, nx, { ptr: { slow: s, fast: f } }))
    while (f >= 0 && nx[f] >= 0) { s = nx[s]; f = nx[nx[f]]; R.add(3, 'cd', `slow moves 1, fast moves 2${f < 0 ? ' and falls off the end' : ''}.`, list(v, nx, { ptr: f < 0 ? { slow: s } : { slow: s, fast: f }, hl: { [s]: 'a' } })) }
    const m = nx[s]; R.add(4, 'e', `slow is just before the middle node, ${v[m]}.`, list(v, nx, { ptr: { slow: s }, hl: { [m]: 'r' } }))
    nx[s] = nx[m]; nx[m] = -1; R.add(4, 'e', 'Skip over it. The middle is gone.', list(v, nx, { ptr: { slow: s }, hl: { [m]: 'x', [s]: 'g' } })); return R.end(walk(v, nx, 0))
  },
  30() {
    const v = [1, 2, 3, 4, 5], nx = chain(5), R = new Rec(); let o = 0, e = 1
    const L = (hl: HL = {}) => list(v, nx, { ptr: { odd: o, even: e }, hl: { 0: 'b', 2: 'b', 4: 'b', 1: 'o', 3: 'o', ...hl } })
    R.add(1, 'a', 'Blue is the odd chain, orange the even chain. Remember where even starts.', L())
    while (e >= 0 && nx[e] >= 0) {
      nx[o] = nx[e]; o = nx[o]; R.add(2, 'b', `odd links past the even node to ${v[o]}.`, L({ [o]: 'a' }))
      nx[e] = nx[o]; if (nx[e] >= 0) { e = nx[e]; R.add(2, 'c', `even links past the odd node to ${v[e]}.`, L({ [e]: 'a' })) } else { R.add(2, 'c', 'even reaches the end.', L()); break }
    }
    nx[o] = 1; R.add(3, 'd', 'The tail of odd connects to the head of even.', list(v, nx, { ptr: { odd: o, evenHead: 1 }, hl: paint(range(0, 5), 'g') })); return R.end(walk(v, nx, 0))
  },
  31() {
    const v = [1, 2, 3, 4, 5], nx = chain(5), R = new Rec(); let p = -1, c = 0
    const P = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).filter(([, i]) => i >= 0)), done = () => p < 0 ? {} : paint(range(0, p + 1), 'g')
    while (c >= 0) {
      const n = nx[c]; R.add(1, 'a', n >= 0 ? `Save next: ${v[n]}.` : 'next is empty. This is the last node.', list(v, nx, { ptr: P({ prev: p, curr: c, next: n }), hl: { ...done(), [c]: 'a' } }))
      nx[c] = p; R.add(2, 'b', p < 0 ? 'Node 1 now points to nothing. It will be the tail.' : `Turn the arrow of ${v[c]} back to ${v[p]}.`, list(v, nx, { ptr: P({ prev: p, curr: c, next: n }), hl: { ...done(), [c]: 'o' } }))
      p = c; c = n; R.add(3, 'cd', 'prev and curr step forward.', list(v, nx, { ptr: P({ prev: p, curr: c }), hl: done() }))
    }
    R.add(4, 'e', 'curr is empty, so prev is the new head.', list(v, nx, { ptr: { head: p }, hl: paint(range(0, 5), 'g') })); return R.end(walk(v, nx, p))
  },
  32() {
    const v = [5, 4, 2, 1], nx = chain(4), R = new Rec(); let s = 0, f = 0
    R.add(1, '', 'Both pointers start at the head.', list(v, nx, { ptr: { slow: 0, fast: 0 } }))
    while (f >= 0 && nx[f] >= 0) { s = nx[s]; f = nx[nx[f]]; R.add(1, 'a', 'slow moves 1, fast moves 2.', list(v, nx, { ptr: f < 0 ? { slow: s } : { slow: s, fast: f }, hl: { [s]: 'a' } })) }
    let p = -1; while (s >= 0) { const n = nx[s]; nx[s] = p; p = s; s = n; R.add(2, 'b', `Turn the arrow of ${v[p]}.`, list(v, nx, { ptr: { prev: p }, hl: paint(range(2, p + 1), 'o') })) }
    let h = 0, best = 0
    while (p >= 0) { best = Math.max(best, v[h] + v[p]); R.add(3, 'c', `Twins ${v[h]} + ${v[p]} = ${v[h] + v[p]}.`, list(v, nx, { ptr: { head: h, prev: p }, hl: { [h]: 'g', [p]: 'g' } }), vars({ best })); h = nx[h]; p = nx[p] }
    R.add(3, 'd', `The largest twin sum is ${best}.`, list(v, nx), vars({ best })); return R.end(best)
  },
  33() {
    const t = lc([3, 9, 20, null, null, 15, 7]), R = new Rec(), tag: Record<number, Val> = {}, hl: HL = {}
    const go = (i: number): number => {
      if (!(i in t)) return 0
      hl[i] = 'a'; R.add(2, 'b', `Node ${t[i]} asks its children.`, tree(t, { hl, tag })); const l = go(2 * i), r = go(2 * i + 1), d = 1 + Math.max(l, r)
      tag[i] = d; hl[i] = 'g'; R.add(l || r ? 3 : 1, 'd', `Node ${t[i]}: 1 + max(${l}, ${r}) = ${d}.`, tree(t, { hl, tag })); return d
    }
    return R.end(go(1))
  },
  34() {
    const A = lc([3, 5, 1, 6, 2]), B = lc([3, 1, 5, null, null, 6, 2]), R = new Rec(), out: number[][] = [[], []], h: HL[] = [{}, {}]
    const S = () => [tree(A, { label: 'root1', hl: h[0] }), tree(B, { label: 'root2', hl: h[1] }), arr(out[0], { label: 'leaves 1', noIdx: true }), arr(out[1], { label: 'leaves 2', noIdx: true })] as const
      ;[A, B].forEach((t, w) => {
        const go = (i: number) => {
          if (!(i in t)) return; const leaf = !(2 * i in t) && !(2 * i + 1 in t); h[w][i] = leaf ? 'g' : 'x'; if (leaf) out[w].push(t[i])
          R.add(leaf ? 2 : 1, leaf ? 'a' : 'b', leaf ? `${t[i]} has no children. Write it down.` : `Pass through ${t[i]}, left side first.`, ...S()); go(2 * i); go(2 * i + 1)
        }; go(1)
      })
    const ok = String(out[0]) === String(out[1]); R.add(3, 'e', ok ? 'The rows match.' : 'Same leaves, different order: false.', ...S()); return R.end(ok)
  },
  35() {
    const t = lc([3, 1, 4, 3, null, 1, 5]), R = new Rec(), hl: HL = {}, tag: Record<number, Val> = {}; let n = 0
    const go = (i: number, m: number) => {
      if (!(i in t)) return; const ok = t[i] >= m
      R.add(1, '', `Arrive at ${t[i]} carrying ${m === -Infinity ? '−∞' : m}.`, tree(t, { hl: { ...hl, [i]: 'a' }, tag }), vars({ good: n })); if (ok) n++; hl[i] = ok ? 'g' : 'x'
      R.add(2, 'a', ok ? `Nobody above is larger. ${t[i]} is good.` : `${m} above is larger. Not good.`, tree(t, { hl, tag }), vars({ good: n })); m = Math.max(m, t[i]); tag[i] = m
      R.add(3, 'bc', `The children will carry ${m}.`, tree(t, { hl, tag }), vars({ good: n })); go(2 * i, m); go(2 * i + 1, m)
    }; go(1, -Infinity); return R.end(n)
  },
  36() {
    const t = lc([10, 5, -3, 3, 2, null, 11, 3, -2, null, 1]), T = 8, R = new Rec(), seen = new Map([[0, 1]]), hl: HL = {}, tag: Record<number, Val> = {}; let n = 0
    const M = (x?: number) => map('sums above', [...seen].filter(([, c]) => c).map(([k, c]) => [k, c, k === x ? 'g' : undefined]))
    R.add(1, 'e', 'The sum 0 is known from the start.', tree(t), M(), vars({ target: T, found: 0 }))
    const go = (i: number, s: number) => {
      if (!(i in t)) return; s += t[i]; tag[i] = s; hl[i] = 'a'; const f = seen.get(s - T) || 0; n += f; if (f) hl[i] = 'g'
      R.add(2, 'ab', `Sum ${s}. Is ${s} − ${T} = ${s - T} above? ${f ? `Yes, ${f} path!` : 'No.'}`, tree(t, { hl, tag }), M(f ? s - T : undefined), vars({ target: T, found: n })); seen.set(s, (seen.get(s) || 0) + 1)
      R.add(3, 'c', `Write ${s} in the notebook for the nodes below.`, tree(t, { hl, tag }), M(s), vars({ target: T, found: n }))
      go(2 * i, s); go(2 * i + 1, s); seen.set(s, seen.get(s)! - 1); hl[i] = f ? 'g' : 'x'; delete tag[i]; R.add(4, 'd', `Leave ${t[i]}, so erase the sum ${s}.`, tree(t, { hl, tag }), M(), vars({ target: T, found: n }))
    }; go(1, 0); return R.end(n)
  },
  37() {
    const t = lc([1, 1, 1, null, 1, null, null, 1, 1, null, 1]), R = new Rec(), hl: HL = {}, tag: Record<number, Val> = {}; let best = 0
    const go = (i: number, l: number, r: number) => {
      if (!(i in t)) return; const m = Math.max(l, r); const up = m > best; best = Math.max(best, m); tag[i] = m; hl[i] = 'a'
      R.add(i === 1 ? 1 : i % 2 ? 3 : 2, i === 1 ? 'd' : i % 2 ? 'ac' : 'ab', i === 1 ? 'Start at the root with length 0.' : m > 1 ? `Turned ${i % 2 ? 'right' : 'left'}: the zigzag is ${m} long.` : `Went the same way or started new: length ${m}.`, tree(t, { hl, tag }), vars({ left: l, right: r, best })); hl[i] = up || i === 1 ? 'g' : 'x'
      go(2 * i, r + 1, 0); go(2 * i + 1, 0, l + 1)
    }; go(1, 0, 0); R.add(4, 'a', `The longest zigzag has ${best} edges.`, tree(t, { hl, tag }), vars({ best })); return R.end(best)
  },
  38() {
    const t = lc([3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]), R = new Rec(), hl: HL = {}, tag: Record<number, Val> = { 4: 'p', 11: 'q' }
    const go = (i: number): number => {
      if (!(i in t)) return 0
      if (i === 4 || i === 11) { hl[i] = 'g'; R.add(1, 'a', `Found ${t[i]}. Report it upward and stop here.`, tree(t, { hl, tag })); return i }
      hl[i] = 'a'; R.add(2, 'bc', `Node ${t[i]} asks both sides.`, tree(t, { hl, tag })); const l = go(2 * i), r = go(2 * i + 1)
      if (l && r) { hl[i] = 'o'; tag[i] = 'LCA'; R.add(3, 'd', `Both sides found one, so ${t[i]} is the answer.`, tree(t, { hl, tag })); return i }
      hl[i] = l || r ? 'b' : 'x'; R.add(4, 'e', l || r ? `Only one side found something, so pass ${t[l || r]} up.` : `Nothing below ${t[i]}. Pass up null.`, tree(t, { hl, tag })); return l || r
    }; return R.end(t[go(1)])
  },
  39() {
    const t = lc([1, 2, 3, null, 5, null, 4]), R = new Rec(), hl: HL = {}, out: number[] = []; let q = [1], lv = 1
    while (q.length) {
      R.add(2, 'a', `Floor ${lv} has ${q.length} node${q.length > 1 ? 's' : ''}.`, tree(t, { hl: { ...hl, ...paint(q, 'b') } }), queue('queue', q.map(i => t[i])), arr(out, { label: 'ans', noIdx: true })); const nq: number[] = []
      q.forEach((i, k) => { const last = k === q.length - 1; if (last) out.push(t[i]); hl[i] = last ? 'g' : 'x'; if (2 * i in t) nq.push(2 * i); if (2 * i + 1 in t) nq.push(2 * i + 1); R.add(last ? 3 : 1, last ? 'c' : 'bd', last ? `${t[i]} is the last on this floor, so you see it.` : `${t[i]} is hidden behind the others.`, tree(t, { hl }), queue('queue', [...q.slice(k + 1), ...nq].map(j => t[j])), arr(out, { label: 'ans', noIdx: true, hl: last ? { [out.length - 1]: 'g' } : {} })) }); q = nq; lv++
    } return R.end(out)
  },
  40() {
    const t = lc([1, 7, 0, 7, -8, null, null]), R = new Rec(), hl: HL = {}, rows: [Val, Val, 'g'?][] = []; let q = [1], lv = 1, best = -Infinity, ans = 1
    while (q.length) {
      let s = 0; R.add(1, 'a', `Level ${lv} has ${q.length} node${q.length > 1 ? 's' : ''}.`, tree(t, { hl: { ...hl, ...paint(q, 'b') } }), map('level sums', rows))
      for (const i of q) { s += t[i]; hl[i] = 'a'; R.add(2, 'b', `Add ${t[i]}. The sum is ${s}.`, tree(t, { hl }), vars({ level: lv, sum: s })) } q.forEach(i => hl[i] = 'x')
      const up = s > best; if (up) { best = s; ans = lv; rows.forEach(r => r.length = 2) } rows.push(up ? [`level ${lv}`, s, 'g'] : [`level ${lv}`, s]); R.add(3, 'c', up ? `${s} is the richest so far.` : `${s} does not beat ${best}.`, tree(t, { hl }), map('level sums', rows))
      q = q.flatMap(i => [2 * i, 2 * i + 1].filter(j => j in t)); lv++
    } R.add(3, 'd', `Level ${ans} wins.`, tree(t), map('level sums', rows)); return R.end(ans)
  },
  41() {
    const t = lc([4, 2, 7, 1, 3]), v = 2, R = new Rec(), hl: HL = {}; let i = 1; const drop = (k: number) => { if (k in t) { hl[k] = 'x'; drop(2 * k); drop(2 * k + 1) } }
    while (i in t && t[i] !== v) { const L = v < t[i]; R.add(1, 'a', `Compare ${v} with ${t[i]}.`, tree(t, { hl: { ...hl, [i]: 'a' } }), vars({ val: v })); hl[i] = 'x'; drop(L ? 2 * i + 1 : 2 * i); R.add(2, 'b', `${v} is ${L ? 'smaller' : 'bigger'}. Go ${L ? 'left' : 'right'} and forget the other side.`, tree(t, { hl }), vars({ val: v })); i = L ? 2 * i : 2 * i + 1 }
    hl[i] = hl[2 * i] = hl[2 * i + 1] = 'g'; R.add(3, 'c', `Found ${v}. Return this subtree.`, tree(t, { hl }), vars({ val: v })); return R.end([t[i], t[2 * i], t[2 * i + 1]])
  },
  42() {
    const t = lc([5, 3, 6, 2, 4, null, 7]), R = new Rec()
    R.add(1, 'a', '3 is smaller than 5. Search on the left.', tree(t, { hl: { 1: 'a' } }), vars({ key: 3 })); R.add(1, '', 'Found 3. It has two children.', tree(t, { hl: { 2: 'r' } }), vars({ key: 3 }))
    R.add(3, 'd', 'Smallest value on its right side: 4.', tree(t, { hl: { 2: 'r', 5: 'a' }, tag: { 5: 'next' } })); t[2] = t[5]; R.add(3, 'e', '4 takes over the seat of 3.', tree(t, { hl: { 2: 'g', 5: 'r' } }))
    delete t[5]; R.add(4, 'f', 'Delete the old 4 from the right side.', tree(t, { hl: { 2: 'g' } })); R.add(2, 'c', 'It had no children, so nothing had to move up. The tree is still a BST.', tree(t, { hl: paint([1, 2, 3, 4, 7], 'g') })); return R.end([5, 4, 6, 2, null, null, 7])
  },
  43() {
    const rooms = [[1], [2], [3], []], R = new Rec(), n: G = rooms.map((_, i) => ({ t: i, x: i, y: 0 })), hl: HL = {}, e: Edge[] = [[0, 1, { dir: true }], [1, 2, { dir: true }], [2, 3, { dir: true }]]
    const P = () => ({ k: 'graph' as const, n, e, hl, label: 'rooms' }), M = () => map('keys inside', rooms.map((r, i) => [`room ${i}`, r.join(', ') || 'none', hl[i] as never]))
    R.add(1, 'c', 'Only room 0 is open.', P(), M()); const go = (i: number) => { hl[i] = 'a'; R.add(1, 'a', `Enter room ${i}.`, P(), M()); hl[i] = 'g'; for (const k of rooms[i]) { R.add(2, 'b', `A key for room ${k}. It is new, so go there.`, P(), M()); if (!hl[k]) go(k) } }; go(0)
    R.add(3, 'd', 'Every room was visited: true.', P(), M()); return R.end(true)
  },
  44() {
    const m = [[1, 1, 0], [1, 1, 0], [0, 0, 1]], R = new Rec(), n: G = [{ t: 0, x: 0, y: 0 }, { t: 1, x: 1, y: 0 }, { t: 2, x: 2, y: 0 }], hl: HL = {}, C = ['b', 'o', 'g'] as const; let p = 0
    const P = () => [{ k: 'graph' as const, n, e: [[0, 1]] as Edge[], hl, label: 'cities' }, grid(m, { label: 'isConnected', row: [0, 1, 2], col: [0, 1, 2] }), vars({ provinces: p })] as Panel[]
    const go = (i: number) => { hl[i] = C[p - 1]; R.add(3, 'a', `Paint city ${i}.`, ...P()); m[i].forEach((v, j) => { if (v && !hl[j]) { R.add(3, 'b', `A road leads to city ${j}. The paint spreads.`, ...P()); go(j) } }) }
    for (let i = 0; i < 3; i++) { if (hl[i]) { R.add(1, '', `City ${i} is already painted.`, ...P()); continue } p++; R.add(2, 'c', `City ${i} has no paint. New province number ${p}.`, ...P()); go(i) }
    R.add(1, 'd', `${p} provinces.`, ...P()); return R.end(p)
  },
  45() {
    const C = [[0, 1], [1, 3], [2, 3], [4, 0], [4, 5]], R = new Rec(), n: G = [{ t: 0, x: 1.5, y: 0 }, { t: 1, x: .7, y: 1 }, { t: 2, x: .7, y: 3 }, { t: 3, x: .7, y: 2 }, { t: 4, x: 2.3, y: 1 }, { t: 5, x: 2.3, y: 2 }], hl: HL = { 0: 'g' }, tone: (undefined | 'r' | 'g')[] = []; let f = 0
    const P = () => [{ k: 'graph' as const, n, e: C.map((c, i) => [c[0], c[1], { dir: true, tone: tone[i] }]) as Edge[], hl }, vars({ flips: f })] as Panel[]
    R.add(1, 'cd', 'Remember every road in both directions, with its real arrow.', ...P()); const go = (u: number, p: number) => C.forEach((c, i) => { const v = c[0] === u ? c[1] : c[1] === u ? c[0] : -1; if (v < 0 || v === p) return; const bad = c[0] === u; if (bad) f++; tone[i] = bad ? 'r' : 'g'; hl[v] = 'a'; R.add(bad ? 3 : 2, bad ? 'b' : 'a', bad ? `The road ${u} to ${v} points away from 0. Flip it.` : `The road from ${v} already leads home.`, ...P()); hl[v] = 'g'; go(v, u) }); go(0, -1)
    R.add(3, 'b', `${f} roads must be turned around.`, ...P()); return R.end(f)
  },
  46() {
    const R = new Rec(), n: G = [{ t: 'a', x: 0, y: 0 }, { t: 'b', x: 1.4, y: 0 }, { t: 'c', x: 2.8, y: 0 }], hl: HL = {}
    const E = (a?: 'g', b?: 'g'): Edge[] => [[0, 1, { dir: true, t: '×2', tone: a }], [1, 2, { dir: true, t: '×3', tone: b }]], P = (v: Record<string, Val>, a?: 'g', b?: 'g') => [{ k: 'graph' as const, n, e: E(a, b), hl }, vars(v)] as Panel[]
    R.add(1, 'e', 'a / b = 2 is a road from a to b that multiplies by 2.', ...P({ 'a / b': 2, 'b / c': 3 })); R.add(1, 'f', 'The way back divides: b to a is ½, c to b is ⅓.', ...P({ 'b / a': '1/2', 'c / b': '1/3' }))
    hl[0] = 'a'; R.add(2, 'a', 'Query a / c. Start at a.', ...P({ query: 'a / c' })); hl[0] = 'x'; hl[1] = 'a'; R.add(2, 'c', 'Walk to b. Value so far: 2.', ...P({ query: 'a / c', product: 2 }, 'g'))
    hl[1] = 'x'; hl[2] = 'g'; R.add(3, 'bc', 'Walk to c: 2 × 3 = 6. Arrived.', ...P({ query: 'a / c', answer: 6 }, 'g', 'g')); R.add(4, 'ad', 'A query with an unknown name like x would return −1.', ...P({ 'x / x': -1 })); return R.end(6)
  },
  47() {
    const z = ['++.+', '...+', '+++.'].map(r => [...r]), R = new Rec(), hl: HL = {}, q: number[][] = [[1, 2, 0]], D = [[0, 1], [1, 0], [0, -1], [-1, 0]]
    const V = () => z.map(r => r.map(c => c === '+' ? '▦' : c === '.' ? '' : c)); z[1][2] = '0'; hl['1,2'] = 'a'; const Q = () => queue('queue (row,col)', q.map(c => `${c[0]},${c[1]}`)); R.add(1, 'a', 'Pour water at the entrance and close it.', grid(V(), { hl }), Q())
    while (q.length) {
      const [r, c, d] = q.shift()!; R.add(2, 'b', `Take cell (${r},${c}) at distance ${d}.`, grid(V(), { hl }), Q())
      for (const [a, b] of D) { const x = r + a, y = c + b; if (x < 0 || y < 0 || x > 2 || y > 3 || z[x][y] !== '.') continue; const ex = !x || !y || x === 2 || y === 3; z[x][y] = String(d + 1); hl[`${x},${y}`] = ex ? 'g' : 'b'; q.push([x, y, d + 1]); R.add(ex ? 3 : 2, ex ? 'd' : 'e', ex ? `(${x},${y}) is on the border. Exit after ${d + 1} step!` : `Spread to (${x},${y}).`, grid(V(), { hl }), Q()); if (ex) return R.end(d + 1) }
    } return R.end(-1)
  },
  48() {
    const g = [[2, 1, 1], [1, 1, 0], [0, 1, 1]], R = new Rec(), F = { 0: '', 1: 'fresh', 2: 'rotten' } as Record<number, string>; let fresh = 6, m = 0, q = [[0, 0]]
    const P = (nw: number[][] = []) => [grid(g.map(r => r.map(c => F[c])), { hl: Object.fromEntries(g.flatMap((r, i) => r.map((c, j) => [`${i},${j}`, nw.some(n => n[0] === i && n[1] === j) ? 'r' : c === 2 ? 'x' : c === 1 ? 'o' : undefined]))) as HL }), vars({ minute: m, fresh })] as Panel[]
    R.add(1, 'a', `One rotten orange and ${fresh} fresh ones.`, ...P([[0, 0]]))
    while (q.length && fresh) { m++; const nq: number[][] = []; for (const [r, c] of q) for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const x = r + a, y = c + b; if (g[x]?.[y] === 1) { g[x][y] = 2; fresh--; nq.push([x, y]) } } q = nq; R.add(2, 'bc', `Minute ${m}: ${nq.length} more go bad.`, ...P(nq)) }
    R.add(3, '', `No fresh orange is left, so the loop stops.`, ...P()); R.add(4, 'd', fresh ? 'Some can never rot: −1.' : `fresh is 0, so return ${m} and not −1.`, ...P()); return R.end(fresh ? -1 : m)
  },
}
