import { Rec, arr, bars, grid, map, paint, range, vars, type Trace, type HL } from './kit.ts'

const vowel = (c: string) => 'aeiouAEIOU'.includes(c)

export const v1: Record<number, () => Trace> = {
  1() {
    const a = 'abc', b = 'pqrs', R = new Rec(); let ans = ''
    const n = Math.max(a.length, b.length)
    const show = (i: number, x: HL, y: HL) => [arr(a, { label: 'word1', hl: x, ptr: { i } }), arr(b, { label: 'word2', hl: y, ptr: { i } }), arr(ans, { label: 'ans', noIdx: true, hl: { [ans.length - 1]: 'g' } })] as const
    R.add(1, 'a', `The longer word has ${n} letters, so we do ${n} rounds.`, ...show(0, {}, {}))
    for (let i = 0; i < n; i++) {
      if (i < a.length) { ans += a[i]; R.add(2, 'b', `Take "${a[i]}" from word1.`, ...show(i, { [i]: 'a' }, {})) }
      else R.add(2, 'b', 'word1 has run out. Skip it.', ...show(i, paint(range(0, a.length), 'x'), {}))
      if (i < b.length) { ans += b[i]; R.add(3, 'c', `Take "${b[i]}" from word2.`, ...show(i, {}, { [i]: 'b' })) }
    }
    R.add(3, 'd', `Zipped: ${ans}`, ...show(n, {}, {})); return R.end(ans)
  },
  2() {
    const a = 'ABABAB', b = 'ABAB', R = new Rec()
    R.add(1, 'a', 'Join them in both orders and compare.', arr(a + b, { label: 'str1 + str2', noIdx: true, hl: paint(range(0, 6), 'a') }), arr(b + a, { label: 'str2 + str1', noIdx: true, hl: paint(range(0, 4), 'b') }))
    R.add(2, 'a', 'Every letter matches, so both words use one common piece.', arr(a + b, { label: 'str1 + str2', noIdx: true, hl: paint(range(0, 10), 'g') }), arr(b + a, { label: 'str2 + str1', noIdx: true, hl: paint(range(0, 10), 'g') }))
    let x = a.length, y = b.length
    while (y) { R.add(3, 'b', `gcd(${x}, ${y}): the remainder is ${x % y}.`, vars({ x, y, 'x % y': x % y }), arr(a, { label: 'str1' })); [x, y] = [y, x % y] }
    R.add(3, 'c', `The gcd is ${x}, so take the first ${x} letters.`, arr(a, { label: 'str1', win: [0, x - 1], hl: paint(range(0, x), 'g') }), vars({ answer: a.slice(0, x) }))
    return R.end(a.slice(0, x))
  },
  3() {
    const c = [2, 3, 5, 1, 3], e = 3, R = new Rec(), best = Math.max(...c), ans: boolean[] = []
    R.add(1, 'a', `The richest kid has ${best} candies. That is the bar.`, bars(c, { hl: { [c.indexOf(best)]: 'o' }, line: best, label: 'candies' }))
    c.forEach((x, i) => {
      const t = [...c]; t[i] += e
      R.add(2, 'b', `Give kid ${i} the ${e} extras: ${x} + ${e} = ${x + e}.`, bars(t, { hl: { [i]: 'a' }, line: best, ptr: { kid: i }, label: 'candies' }), arr(ans.map(String), { label: 'ans', noIdx: true }))
      ans.push(x + e >= best)
      R.add(3, 'b', `${x + e} ${x + e >= best ? 'reaches' : 'does not reach'} ${best}, so the answer is ${ans[i]}.`, bars(t, { hl: { [i]: ans[i] ? 'g' : 'r' }, line: best, ptr: { kid: i }, label: 'candies' }), arr(ans.map(String), { label: 'ans', noIdx: true, hl: { [i]: ans[i] ? 'g' : 'r' } }))
    })
    return R.end(ans)
  },
  4() {
    const b = [1, 0, 0, 0, 1, 0, 0], R = new Rec(); let n = 2
    const f = () => b.map(x => x ? '✿' : '·')
    for (let i = 0; i < b.length; i++) {
      const L = i === 0 || !b[i - 1], G = i === b.length - 1 || !b[i + 1], ok = L && G && !b[i]
      const h: HL = { [i]: ok ? 'g' : 'r' }; if (i) h[i - 1] = L ? 'b' : 'o'; if (i < b.length - 1) h[i + 1] = G ? 'b' : 'o'
      R.add(ok ? 2 : 1, 'b', ok ? `Plot ${i} is empty and so are its neighbours.` : b[i] ? `Plot ${i} already has a flower.` : `Plot ${i} has a flower next to it.`, arr(f(), { ptr: { i }, hl: h, label: 'flowerbed' }), vars({ n }))
      if (ok) { b[i] = 1; n--; R.add(3, 'c', `Plant at ${i}. ${n} left to place.`, arr(f(), { ptr: { i }, hl: { [i]: 'g' }, label: 'flowerbed' }), vars({ n })) }
    }
    R.add(4, 'd', n <= 0 ? 'n reached 0, so all the flowers fit.' : 'Not enough room.', arr(f(), { label: 'flowerbed' }), vars({ n, answer: String(n <= 0) }))
    return R.end(n <= 0)
  },
  5() {
    const s = [...'leetcode'], R = new Rec(), done: HL = {}; let l = 0, r = s.length - 1
    const A = (h: HL = {}) => arr(s, { ptr: { l, r }, hl: { ...done, ...h } })
    R.add(1, 'a', 'One pointer at each end.', A())
    while (l < r) {
      if (!vowel(s[l])) { R.add(2, 'b', `"${s[l]}" is not a vowel. Move l.`, A({ [l]: 'x' })); l++ }
      else if (!vowel(s[r])) { R.add(2, 'c', `"${s[r]}" is not a vowel. Move r.`, A({ [r]: 'x' })); r-- }
      else {
        R.add(3, 'd', `"${s[l]}" and "${s[r]}" are both vowels.`, A({ [l]: 'a', [r]: 'a' }));[s[l], s[r]] = [s[r], s[l]]
        done[l] = done[r] = 'g'; R.add(3, 'd', 'Swap them and step inward.', A()); l++; r--
      }
    }
    R.add(3, 'e', `The pointers met: ${s.join('')}`, arr(s, { hl: done })); return R.end(s.join(''))
  },
  6() {
    const w = 'the sky is blue'.split(' '), R = new Rec(); let ans: string[] = []
    R.add(1, 'a', 'The stream splits the text and ignores extra spaces.', arr(w, { label: 'words', noIdx: true }), arr(ans, { label: 'ans', noIdx: true }))
    w.forEach((x, i) => {
      R.add(1, 'b', `Read the word "${x}".`, arr(w, { label: 'words', noIdx: true, hl: { ...paint(range(0, i), 'x'), [i]: 'a' } }), arr(ans, { label: 'ans', noIdx: true }))
      ans = [x, ...ans]
      R.add(i ? 3 : 2, 'c', i ? `Put it in front, with one space.` : 'The answer was empty, so no space is needed.', arr(w, { label: 'words', noIdx: true, hl: paint(range(0, i + 1), 'x') }), arr(ans, { label: 'ans', noIdx: true, hl: { 0: 'g' } }))
    })
    R.add(3, 'd', ans.join(' '), arr(ans, { label: 'ans', noIdx: true, hl: paint(range(0, 4), 'g') })); return R.end(ans.join(' '))
  },
  7() {
    const a = [1, 2, 3, 4], n = 4, ans = [1, 1, 1, 1], R = new Rec(); let L = 1, G = 1
    for (let i = 0; i < n; i++) {
      ans[i] = L; R.add(1, 'a', `Everything left of ${a[i]} multiplies to ${L}. Store it.`, arr(a, { label: 'nums', ptr: { i }, hl: { ...paint(range(0, i), 'b'), [i]: 'a' } }), arr(ans, { label: 'ans', hl: { [i]: 'b' } }), vars({ left: L }))
      L *= a[i]
    }
    for (let i = n - 1; i >= 0; i--) {
      R.add(2, 'd', `Everything right of ${a[i]} multiplies to ${G}.`, arr(a, { label: 'nums', ptr: { i }, hl: { ...paint(range(i + 1, n), 'o'), [i]: 'a' } }), arr(ans, { label: 'ans', hl: { [i]: 'b' } }), vars({ right: G }))
      ans[i] *= G; R.add(3, 'c', `${ans[i] / G} × ${G} = ${ans[i]}`, arr(a, { label: 'nums', ptr: { i }, hl: { [i]: 'a' } }), arr(ans, { label: 'ans', hl: { [i]: 'g' } }), vars({ right: G })); G *= a[i]
    }
    R.add(3, 'e', 'Every cell is left × right.', arr(a, { label: 'nums' }), arr(ans, { label: 'ans', hl: paint(range(0, n), 'g') })); return R.end(ans)
  },
  8() {
    const a = [2, 1, 5, 0, 4, 6], R = new Rec(); let f = Infinity, s = Infinity; const z = (x: number) => x === Infinity ? '∞' : x
    for (let i = 0; i < a.length; i++) {
      const x = a[i]
      if (x <= f) { f = x; R.add(1, 'a', `${x} is the smallest so far. first = ${x}.`, bars(a, { ptr: { x: i }, hl: { [i]: 'b' } }), vars({ first: z(f), second: z(s) })) }
      else if (x <= s) { s = x; R.add(2, 'b', `${x} is bigger than first, so second = ${x}.`, bars(a, { ptr: { x: i }, hl: { [i]: 'o' } }), vars({ first: z(f), second: z(s) })) }
      else { R.add(3, 'c', `${x} beats second (${s}). The triplet exists!`, bars(a, { ptr: { x: i }, hl: { [i]: 'g' } }), vars({ first: z(f), second: z(s), third: x })); return R.end(true) }
    }
    return R.end(false)
  },
  9() {
    const c = [...'aabbccc'], n = c.length, R = new Rec(); let w = 0, i = 0
    while (i < n) {
      const ch = c[i], st = i; while (i < n && c[i] === ch) i++
      R.add(1, 'a', `The run of "${ch}" has ${i - st} letter${i - st > 1 ? 's' : ''}.`, arr(c, { ptr: { write: w, i }, win: [st, i - 1], hl: paint(range(0, w), 'g') }))
      c[w++] = ch; R.add(2, 'b', `Write "${ch}" once.`, arr(c, { ptr: { write: w, i }, hl: { ...paint(range(0, w), 'g'), [w - 1]: 'a' } }))
      if (i - st > 1) { for (const d of String(i - st)) c[w++] = d; R.add(3, 'cd', `Then write the count ${i - st}.`, arr(c, { ptr: { write: w, i }, hl: { ...paint(range(0, w), 'g'), [w - 1]: 'a' } })) }
    }
    R.add(3, 'e', `New length is ${w}: ${c.slice(0, w).join('')}`, arr(c, { hl: { ...paint(range(0, w), 'g'), ...paint(range(w, n), 'x') } })); return R.end(w)
  },
  10() {
    const a = [0, 1, 0, 3, 12], R = new Rec(); let pos = 0
    R.add(1, 'a', 'pos is the next front seat.', arr(a, { ptr: { pos, i: 0 } }))
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) R.add(2, 'b', 'A zero. Leave it and move on.', arr(a, { ptr: { pos, i }, hl: { ...paint(range(0, pos), 'g'), [i]: 'x' } }))
      else {
        R.add(2, 'b', `${a[i]} is not zero, so it gets the seat at ${pos}.`, arr(a, { ptr: { pos, i }, hl: { ...paint(range(0, pos), 'g'), [i]: 'a', [pos]: pos === i ? 'a' : 'o' } }))
        ;[a[i], a[pos]] = [a[pos], a[i]]; pos++; R.add(3, 'c', 'Swap, then pos moves on.', arr(a, { ptr: { pos, i }, hl: paint(range(0, pos), 'g') }))
      }
    }
    R.add(3, 'd', 'All the zeros ended up at the back.', arr(a, { hl: { ...paint(range(0, pos), 'g'), ...paint(range(pos, 5), 'x') } })); return R.end(a)
  },
  11() {
    const s = 'abc', t = 'ahbgdc', R = new Rec(); let i = 0
    const S = () => arr(s, { label: 's', ptr: { i }, hl: paint(range(0, i), 'g') })
    R.add(1, 'a', `Looking for "${s[0]}" first.`, S(), arr(t, { label: 't' }))
    for (let j = 0; j < t.length; j++) {
      if (i < s.length && s[i] === t[j]) { i++; R.add(3, 'bc', `"${t[j]}" matches. Tick it off.`, S(), arr(t, { label: 't', ptr: { c: j }, hl: { [j]: 'g' } })) }
      else R.add(2, 'b', `"${t[j]}" is not on the list yet. Keep walking.`, S(), arr(t, { label: 't', ptr: { c: j }, hl: { [j]: 'x' } }))
    }
    R.add(4, 'd', i === s.length ? 'Every letter is ticked, so the answer is true.' : 'Some letters are missing.', S(), arr(t, { label: 't' })); return R.end(i === s.length)
  },
  12() {
    const h = [1, 8, 6, 2, 5, 4, 8, 3, 7], R = new Rec(); let l = 0, r = 8, best = 0
    R.add(1, 'a', 'Start with the widest pair of walls.', bars(h, { ptr: { l, r } }), vars({ best }))
    while (l < r) {
      const m = Math.min(h[l], h[r]), A = (r - l) * m; best = Math.max(best, A)
      R.add(2, 'b', `${r - l} wide × ${m} high = ${A}.`, bars(h, { ptr: { l, r }, water: [l, r, m], hl: { [l]: 'a', [r]: 'a' } }), vars({ area: A, best }))
      const left = h[l] < h[r]; R.add(3, 'c', `The ${left ? 'left' : 'right'} wall ${h[l] === h[r] ? 'ties' : 'is shorter'}, so move it.`, bars(h, { ptr: { l, r }, hl: { [left ? l : r]: 'r' } }), vars({ best })); left ? l++ : r--
    }
    R.add(3, 'd', `The walls met. The best is ${best}.`, bars(h), vars({ best })); return R.end(best)
  },
  13() {
    const a = [3, 1, 3, 4, 3], k = 6, R = new Rec(), used: HL = {}; R.add(1, 'a', 'Before sorting.', arr(a), vars({ k }))
    a.sort((x, y) => x - y); R.add(1, 'a', 'Sorted, so small is left and big is right.', arr(a), vars({ k })); let l = 0, r = 4, p = 0
    while (l < r) {
      const s = a[l] + a[r], P = { l, r }
      R.add(2, '', `Smallest ${a[l]} plus largest ${a[r]}.`, arr(a, { ptr: P, hl: { ...used, [l]: 'a', [r]: 'a' } }), vars({ k, sum: s, pairs: p }))
      if (s === k) { p++; used[l] = used[r] = 'g'; R.add(3, 'b', `${a[l]} + ${a[r]} = ${k}. That is a pair, so move both.`, arr(a, { ptr: P, hl: { ...used } }), vars({ k, sum: s, pairs: p })); l++; r-- }
      else { R.add(4, s < k ? 'c' : 'd', `${a[l]} + ${a[r]} = ${s}. Too ${s < k ? 'small, move l' : 'big, move r'}.`, arr(a, { ptr: P, hl: { ...used, [l]: 'a', [r]: 'a' } }), vars({ k, sum: s, pairs: p })); s < k ? l++ : r-- }
    }
    R.add(3, 'e', `No more partners. ${p} pair in total.`, arr(a, { hl: used }), vars({ k, pairs: p })); return R.end(p)
  },
  14() {
    const a = [1, 12, -5, -6, 50, 3], k = 4, R = new Rec(); let s = a.slice(0, k).reduce((x, y) => x + y), best = s
    R.add(1, 'a', `The first window adds up to ${s}.`, arr(a, { win: [0, k - 1] }), vars({ sum: s, best }))
    for (let i = k; i < a.length; i++) {
      s += a[i] - a[i - k]; R.add(2, 'b', `${a[i]} comes in, ${a[i - k]} goes out. The sum is ${s}.`, arr(a, { win: [i - k + 1, i], hl: { [i]: 'g', [i - k]: 'r' } }), vars({ sum: s, best }))
      best = Math.max(best, s); R.add(3, 'c', `Best sum so far: ${best}.`, arr(a, { win: [i - k + 1, i] }), vars({ sum: s, best }))
    }
    R.add(3, 'd', `${best} / ${k} = ${best / k}`, arr(a), vars({ best, answer: best / k })); return R.end(best / k)
  },
  15() {
    const s = 'abciiidef', k = 3, R = new Rec(); let c = 0, best = 0
    for (let i = 0; i < s.length; i++) {
      const w: [number, number] = [Math.max(0, i - k), i]
      if (vowel(s[i])) c++; R.add(1, 'a', `"${s[i]}" enters${vowel(s[i]) ? ': +1' : ', not a vowel'}.`, arr(s, { win: w, hl: { [i]: vowel(s[i]) ? 'g' : 'x' } }), vars({ count: c, best }))
      if (i >= k) { if (vowel(s[i - k])) c--; R.add(2, 'b', `"${s[i - k]}" leaves${vowel(s[i - k]) ? ': −1' : ', not a vowel'}.`, arr(s, { win: [i - k + 1, i], hl: { [i - k]: 'r' } }), vars({ count: c, best })) }
      if (c > best) { best = c; R.add(3, 'c', `New best: ${best}.`, arr(s, { win: [Math.max(0, i - k + 1), i], hl: {} }), vars({ count: c, best })) }
    }
    R.add(3, 'd', `The best window has ${best} vowels.`, arr(s, { hl: paint([3, 4, 5], 'g') }), vars({ best })); return R.end(best)
  },
  16() {
    const a = [1, 1, 0, 0, 1, 1, 1, 0, 1], k = 1, R = new Rec(); let l = 0, z = 0, best = 0, at: [number, number] = [0, 0]
    for (let r = 0; r < a.length; r++) {
      if (!a[r]) z++; R.add(1, 'a', a[r] ? 'Expand over a 1.' : `Expand over a 0. Zeros inside: ${z}.`, arr(a, { win: [l, r], ptr: { left: l, right: r }, hl: { [r]: a[r] ? 'g' : 'o' } }), vars({ zeros: z, k, best }))
      while (z > k) { const out = a[l]; if (!out) z--; l++; R.add(2, 'bc', `Too many zeros. Drop ${out} from the left.`, arr(a, { win: [l, r], ptr: { left: l, right: r }, hl: { [l - 1]: 'r' } }), vars({ zeros: z, k, best })) }
      if (r - l + 1 > best) { best = r - l + 1; at = [l, r]; R.add(3, 'd', `The window is valid with length ${best}. New best.`, arr(a, { win: [l, r], ptr: { left: l, right: r } }), vars({ zeros: z, k, best })) }
    }
    R.add(3, 'd', `The longest stretch is ${best}.`, arr(a, { win: at, hl: paint(range(at[0], at[1] + 1), 'g') }), vars({ best })); return R.end(best)
  },
  17() {
    const a = [0, 1, 1, 1, 0, 1, 1, 0, 1], R = new Rec(); let l = 0, z = 0, best = 0, at: [number, number] = [0, 0]
    for (let r = 0; r < a.length; r++) {
      if (!a[r]) z++; R.add(1, 'a', a[r] ? 'Expand over a 1.' : `Expand over a 0. Zeros inside: ${z}.`, arr(a, { win: [l, r], ptr: { left: l, right: r }, hl: { [r]: a[r] ? 'g' : 'o' } }), vars({ zeros: z, best }))
      while (z > 1) { const out = a[l]; if (!out) z--; l++; R.add(2, 'bc', `Two zeros. Drop ${out} from the left.`, arr(a, { win: [l, r], ptr: { left: l, right: r }, hl: { [l - 1]: 'r' } }), vars({ zeros: z, best })) }
      if (r - l > best) { best = r - l; at = [l, r]; R.add(3, 'd', `${r - l + 1} in the window, minus the deleted one = ${best}.`, arr(a, { win: [l, r], ptr: { left: l, right: r } }), vars({ zeros: z, best })) }
    }
    R.add(3, 'd', `Delete the zero in this window and ${best} ones remain.`, arr(a, { win: at, hl: Object.fromEntries(range(at[0], at[1] + 1).map(i => [i, a[i] ? 'g' : 'r'])) }), vars({ best })); return R.end(best)
  },
  18() {
    const g = [-5, 1, 5, 0, -7], R = new Rec(), H = [0]; let h = 0, best = 0
    R.add(1, 'a', 'Start at height 0.', arr(g, { label: 'gain' }), arr(H, { label: 'heights', hl: { 0: 'o' } }), vars({ height: h, best }))
    g.forEach((x, i) => {
      h += x; H.push(h); R.add(2, 'b', `${x < 0 ? 'Drop' : 'Climb'} ${Math.abs(x)}. Now at ${h}.`, arr(g, { label: 'gain', hl: { [i]: 'a' } }), arr(H, { label: 'heights', hl: { [i + 1]: 'a' } }), vars({ height: h, best }))
      if (h > best) { best = h; R.add(3, 'c', `A new peak: ${best}.`, arr(g, { label: 'gain' }), arr(H, { label: 'heights', hl: { [i + 1]: 'g' } }), vars({ height: h, best })) }
    })
    R.add(3, 'c', `The highest point was ${best}.`, arr(H, { label: 'heights', hl: { [H.indexOf(best)]: 'g' } }), vars({ best })); return R.end(best)
  },
  19() {
    const a = [1, 7, 3, 6, 5, 6], R = new Rec(), T = a.reduce((x, y) => x + y); let L = 0
    R.add(1, 'a', `The total weight is ${T}.`, arr(a, { hl: paint(range(0, 6), 'b') }), vars({ total: T, left: 0 }))
    for (let i = 0; i < a.length; i++) {
      const G = T - L - a[i], h: HL = { ...paint(range(0, i), 'b'), ...paint(range(i + 1, 6), 'o'), [i]: G === L ? 'g' : 'a' }
      R.add(G === L ? 3 : 2, 'b', `left ${L}, right ${T} − ${L} − ${a[i]} = ${G}. ${G === L ? 'Balanced!' : 'Not equal.'}`, arr(a, { ptr: { i }, hl: h }), vars({ total: T, left: L, right: G }))
      if (G === L) return R.end(i)
      L += a[i]; R.add(4, 'c', `${a[i]} joins the left side.`, arr(a, { ptr: { i }, hl: paint(range(0, i + 1), 'b') }), vars({ total: T, left: L }))
    }
    return R.end(-1)
  },
  20() {
    const A = [1, 2, 3], B = [2, 4, 6], R = new Rec(), o: number[][] = [[], []]
    R.add(1, 'a', 'Two sets, with no duplicates.', arr(A, { label: 'set a', noIdx: true }), arr(B, { label: 'set b', noIdx: true }))
      ; ([[A, B, 0], [B, A, 1]] as const).forEach(([X, Y, w]) => X.forEach((x, i) => {
        const hit = Y.indexOf(x); if (hit < 0) o[w].push(x)
        const hx: HL = { [i]: hit < 0 ? 'g' : 'x' }, hy: HL = hit < 0 ? {} : { [hit]: 'r' }
        R.add(2 + w, w ? 'c' : 'b', hit < 0 ? `${x} is missing from the other list. Keep it.` : `${x} is on both lists. Skip it.`, arr(A, { label: 'set a', noIdx: true, hl: w ? hy : hx }), arr(B, { label: 'set b', noIdx: true, hl: w ? hx : hy }), arr(o[0], { label: 'only in a', noIdx: true }), arr(o[1], { label: 'only in b', noIdx: true }))
      }))
    R.add(3, 'd', 'Both answers are ready.', arr(o[0], { label: 'only in a', noIdx: true, hl: paint([0, 1], 'g') }), arr(o[1], { label: 'only in b', noIdx: true, hl: paint([0, 1], 'g') })); return R.end(o)
  },
  21() {
    const a = [1, 2, 2, 1, 1, 3], R = new Rec(), f = new Map<number, number>(), S: number[] = []
    a.forEach((x, i) => { f.set(x, (f.get(x) || 0) + 1); R.add(1, 'a', `Another ${x}. Its count is ${f.get(x)}.`, arr(a, { hl: { [i]: 'a' } }), map('freq', [...f].map(([k, v]) => [k, v, k === x ? 'a' : undefined]))) })
      ;[...f].forEach(([k, v]) => { const dup = S.includes(v); if (!dup) S.push(v); R.add(2, 'b', `Put the count ${v} into the set.`, map('freq', [...f].map(([q, w]) => [q, w, q === k ? 'a' : undefined])), arr(S, { label: 'counts', noIdx: true, hl: { [S.indexOf(v)]: dup ? 'r' : 'g' } })) })
    R.add(3, 'c', `${S.length} different counts for ${f.size} numbers, so the answer is ${S.length === f.size}.`, map('freq', [...f]), arr(S, { label: 'counts', noIdx: true, hl: paint(range(0, S.length), 'g') })); return R.end(S.length === f.size)
  },
  22() {
    const w1 = 'cabbba', w2 = 'abbccc', R = new Rec(), cnt = (w: string) => ['a', 'b', 'c'].map(c => [...w].filter(x => x === c).length), A = cnt(w1), B = cnt(w2), L = ['a', 'b', 'c']
    const M = (l: string, v: number[], t?: 'g' | 'a') => map(l, v.map((x, i) => [L[i], x, t]))
    R.add(1, 'a', 'Count the letters of both words.', arr(w1, { label: 'word1', noIdx: true }), arr(w2, { label: 'word2', noIdx: true }), M('counts of word1', A), M('counts of word2', B))
    R.add(2, 'b', 'Both use exactly a, b and c. Good.', M('counts of word1', A, 'a'), M('counts of word2', B, 'a'))
    A.sort((x, y) => x - y); B.sort((x, y) => x - y)
    R.add(3, 'c', 'Forget who owns which count and sort them.', arr(A, { label: 'word1 sorted', noIdx: true, hl: paint([0, 1, 2], 'b') }), arr(B, { label: 'word2 sorted', noIdx: true, hl: paint([0, 1, 2], 'b') }))
    const ok = String(A) === String(B); R.add(3, 'd', 'The bags of counts are equal, so the answer is true.', arr(A, { label: 'word1 sorted', noIdx: true, hl: paint([0, 1, 2], 'g') }), arr(B, { label: 'word2 sorted', noIdx: true, hl: paint([0, 1, 2], 'g') })); return R.end(ok)
  },
  23() {
    const g = [[3, 2, 1], [1, 7, 6], [2, 7, 7]], R = new Rec(), m = new Map<string, number>(); let ans = 0
    g.forEach((r, i) => { const k = r.join(','); m.set(k, (m.get(k) || 0) + 1); R.add(1, 'a', `File row ${i}: ${k}.`, grid(g, { hl: Object.fromEntries([0, 1, 2].map(c => [`${i},${c}`, 'b'])) }), map('rows', [...m])) })
    for (let c = 0; c < 3; c++) {
      const k = g.map(r => r[c]).join(','), hit = m.get(k)
      R.add(2, 'b', `Column ${c} reads ${k}.`, grid(g, { hl: Object.fromEntries([0, 1, 2].map(r => [`${r},${c}`, 'a'])) }), map('rows', [...m]), vars({ ans })); ans += hit || 0
      R.add(3, 'c', hit ? `A row matches. Add ${hit}.` : 'No row looks like that.', grid(g, { hl: Object.fromEntries([0, 1, 2].map(r => [`${r},${c}`, hit ? 'g' : 'x'])) }), map('rows', [...m].map(([q, v]) => [q, v, q === k ? 'g' : undefined])), vars({ ans }))
    }
    return R.end(ans)
  },
}
