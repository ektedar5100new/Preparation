/** The language part: real counting, real sums, very small examples. No React in here. */
import { argmax, clamp, mean, rng, softmax, sum } from './math.ts'

export const words = (s: string): string[] => s.toLowerCase().replace(/[’']/g, "'").match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? []
const stop = new Set('a an the is am are was were be been to of in on at for and or but i you he she it we they me my your his her our their this that with from by as do does did will would can could please so very have has had there not'.split(' '))
export const isStop = (w: string) => stop.has(w)
/** Cuts common endings. A light version of what a real stemmer does. */
export function stem(w: string) {
  if (w.length < 4) return w
  for (const [end, put] of [['ies', 'y'], ['sses', 'ss'], ['ing', ''], ['edly', ''], ['ed', ''], ['ly', ''], ['es', 'e'], ['s', '']]) if (w.endsWith(end) && w.length - end.length > 2 && !(end === 's' && /[su]s$/.test(w))) { const r = w.slice(0, -end.length) + put; return /([bdgmnprt])\1$/.test(r) && !put ? r.slice(0, -1) : r }
  return w
}

/* ---------- understanding one sentence ---------- */
export type Tag = 'verb' | 'noun' | 'name' | 'number' | 'adjective' | 'small word'
export type Kind = 'place' | 'time' | 'person' | 'food' | 'number'
const has = (s: string) => new Set(s.split(' ')), places = has('delhi mumbai pune goa chennai kolkata bengaluru bangalore hyderabad jaipur patna lucknow london paris'), times = has('today tomorrow tonight now morning evening afternoon night monday tuesday wednesday thursday friday saturday sunday'), names = has('ravi priya amit neha rahul anita mom dad sam'), foods = has('pizza biryani dosa tea coffee burger samosa rice paneer noodles momos'), verbs = has('book order play send call find show tell set wake cancel stop buy get want need bring open remind go turn eat drink make give text start travel fly rain'), adjs = has('hot cold cheap fast big small loud sad happy new old good bad large spicy best early late')
export const tagOf = (w: string): Tag => /^\d/.test(w) || kindOf(w) === 'number' ? 'number' : places.has(w) || names.has(w) ? 'name' : verbs.has(w) || verbs.has(stem(w)) ? 'verb' : adjs.has(w) ? 'adjective' : isStop(w) || ['what', 'how', 'where', 'when', 'who', 'some', 'up'].includes(w) ? 'small word' : 'noun'
/** `before` is the word in front: "am" is a time after a number, but not after "I". */
export const kindOf = (w: string, before = ''): Kind | null => places.has(w) ? 'place' : times.has(w) || ((w === 'am' || w === 'pm') && /^\d/.test(before)) ? 'time' : names.has(w) ? 'person' : foods.has(w) || foods.has(stem(w)) ? 'food' : /^\d/.test(w) || ['one', 'two', 'three', 'four', 'five'].includes(w) ? 'number' : null

/** Counts words per group, then asks: which group makes these words most likely? */
export class Bayes {
  names: string[]; count: Record<string, number>[]; total: number[]; prior: number[]; vocab = new Set<string>()
  constructor(data: [string, string[]][], cut = (s: string) => words(s)) {
    this.names = data.map(d => d[0]); const all = sum(data.map(d => d[1].length)); this.prior = data.map(d => d[1].length / all)
    this.count = data.map(([, xs]) => { const c: Record<string, number> = Object.create(null); xs.flatMap(cut).forEach(w => { c[w] = (c[w] ?? 0) + 1; this.vocab.add(w) }); return c })
    this.total = this.count.map(c => sum(Object.values(c)))
  }
  /** The chance of this word in each group. One is added to every count, so nothing is ever impossible. */
  chance(w: string) { return this.names.map((_, i) => ((this.count[i][w] ?? 0) + 1) / (this.total[i] + this.vocab.size)) }
  guess(ws: string[]) { const known = ws.filter(w => this.vocab.has(w)); return softmax(this.prior.map((p, i) => Math.log(p) + sum(known.map(w => Math.log(this.chance(w)[i]))))) }
}
export const intents = new Bayes([
  ['Book a trip', ['book a flight to delhi', 'i want to fly to goa tomorrow', 'get me a train ticket to pune', 'book a bus ticket for friday', 'find cheap flights to mumbai', 'i need to travel to chennai', 'book a cab to the airport', 'two tickets to jaipur']],
  ['Order food', ['order a pizza', 'i want to eat biryani', 'get me two hot coffee', 'order dosa and tea', 'i am hungry bring some noodles', 'send a burger to my home', 'order spicy paneer for dinner', 'i want something to drink']],
  ['Play music', ['play some music', 'play a sad song', 'play the new song', 'turn on loud music', 'start my party playlist', 'play old hindi songs', 'i want to listen to music', 'next song please']],
  ['Ask the weather', ['will it rain today', 'what is the weather in delhi', 'is it hot in goa', 'how cold is it tonight', 'show the weather for tomorrow', 'do i need an umbrella', 'will it be sunny on sunday', 'how is the weather today']],
  ['Set an alarm', ['wake me up at 6', 'set an alarm for 7 am', 'remind me to call mom', 'set a reminder for tomorrow morning', 'wake me early', 'alarm at 5 pm', 'remind me at night', 'set alarm for monday']],
], s => words(s).filter(w => !isStop(w)).map(stem))
export const intentOf = (s: string) => intents.guess(words(s).filter(w => !isStop(w)).map(stem))

export const mails: [string, string[]][] = [
  ['Spam', ['win a free prize now', 'free money click here', 'claim your free gift card', 'you won a lottery click now', 'cheap loan offer today', 'urgent account blocked click the link', 'win cash prize today', 'free offer only today']],
  ['Not spam', ['are we meeting for lunch today', 'please send the report', 'happy birthday see you at home', 'class notes for the exam', 'can you call me after work', 'the project meeting is at noon', 'mom says dinner is ready', 'send me your notes please']],
]
export const spam = new Bayes(mails)
/** How hard each word pulls. Above zero is towards spam. */
export const pulls = (s: string) => words(s).map(w => { const [a, b] = spam.chance(w); return { w, known: spam.vocab.has(w), pull: spam.vocab.has(w) ? Math.log(a / b) : 0 } })

/* ---------- counting words ---------- */
export const docs: [string, string][] = [
  ['Cricket', 'the captain hit the ball and the team won the cricket match'],
  ['Cooking', 'cut the onion and cook the rice in the hot pan'],
  ['Space', 'the rocket went to the moon and the team saw the earth'],
  ['Football', 'the team kicked the ball and the goal won the match'],
]
export function tfidf(query: string) {
  const D = docs.map(d => words(d[1])), vocab = [...new Set(D.flat())], idf = Object.fromEntries(vocab.map(w => [w, Math.log(D.length / D.filter(d => d.includes(w)).length)])) as Record<string, number>
  const tf = (d: string[], w: string) => d.filter(x => x === w).length / (d.length || 1), row = (d: string[]) => vocab.map(w => tf(d, w) * idf[w]), q = words(query), Q = row(q)
  return { vocab, idf, count: D.map(d => vocab.map(w => d.filter(x => x === w).length)), weight: D.map(row), score: D.map(d => cosine(row(d), Q)), known: q.filter(w => vocab.includes(w)) }
}
export const cosine = (a: number[], b: number[]) => { const n = Math.hypot(...a) * Math.hypot(...b); return n ? sum(a.map((v, i) => v * b[i])) / n : 0 }

/* ---------- words as places on a map ---------- */
/** Placed by hand so that the idea is easy to see. Every pair keeps the same step: man to woman equals king to queen. */
export const atlas: Record<string, { x: number; y: number; c: number }> = (() => {
  const o: Record<string, { x: number; y: number; c: number }> = {}, put = (w: string, x: number, y: number, c: number) => { o[w] = { x, y, c } }
  const she = [1.55, -.5], king = [.55, 2.5]
  put('man', 1, 5.6, 0); put('woman', 1 + she[0], 5.6 + she[1], 0); put('king', 1 + king[0], 5.6 + king[1], 0); put('queen', 1.06 + she[0] + king[0], 5.56 + she[1] + king[1], 0); put('boy', .75, 4.15, 0); put('girl', .78 + she[0], 4.13 + she[1], 0)
  const cap = [.35, -1.75]; ([['India', 5.4, 9.3, 'Delhi'], ['Japan', 7, 9.15, 'Tokyo'], ['France', 8.7, 9.35, 'Paris']] as const).forEach(([a, x, y, b], i) => { put(a, x, y, 1); put(b, x + cap[0] + i * .03, y + cap[1] - i * .02, 1) })
  put('apple', 6.6, 3.7, 2); put('mango', 7.7, 3.95, 2); put('banana', 8.9, 3.6, 2); put('rice', 8.2, 2.7, 2); put('bread', 6.9, 2.65, 2)
  const ed = [-.25, -1.3]; ([['walk', 1.5, 2.4, 'walked'], ['play', 2.9, 2.5, 'played'], ['jump', 4.3, 2.35, 'jumped']] as const).forEach(([a, x, y, b], i) => { put(a, x, y, 3); put(b, x + ed[0] + i * .03, y + ed[1], 3) })
  return o
})()
export const sumsOf: [string, string, string][] = [['king', 'man', 'woman'], ['Paris', 'France', 'India'], ['walked', 'walk', 'play'], ['queen', 'king', 'boy']]
/** a − b + c, and the word that stands closest to that place. */
export function analogy(a: string, b: string, c: string) { const x = atlas[a].x - atlas[b].x + atlas[c].x, y = atlas[a].y - atlas[b].y + atlas[c].y, near = Object.keys(atlas).filter(w => ![a, b, c].includes(w)).sort((p, q) => Math.hypot(atlas[p].x - x, atlas[p].y - y) - Math.hypot(atlas[q].x - x, atlas[q].y - y)); return { x, y, word: near[0] } }
export const nearWords = (w: string, n = 3) => Object.keys(atlas).filter(k => k !== w).map(k => ({ w: k, d: Math.hypot(atlas[k].x - atlas[w].x, atlas[k].y - atlas[w].y) })).sort((a, b) => a.d - b.d).slice(0, n)

/* ---------- attention ---------- */
/** What each word offers and what it looks for. Set by hand; in a real model these numbers are learned.
    Order: can be tired, can be wide, describes a state, is an action, points at something, follows directly. */
type V6 = [number, number, number, number, number, number]
const offer: Record<string, V6> = { cat: [3, 0, 0, 0, 0, 0], road: [0, 3, 0, 0, 0, 0], tired: [.4, 0, 3, 0, 0, 0], wide: [0, .4, 3, 0, 0, 0], cross: [0, 0, 0, 3, 0, 0], it: [.6, .6, 0, 0, 2.4, 0], was: [0, 0, .6, .8, 0, 0], did: [0, 0, 0, 1.2, 0, 0], not: [0, 0, .5, 1, 0, 0], because: [0, 0, .3, .3, 0, 0], the: [0, 0, 0, 0, .5, 0], ripe: [0, 0, 3, 0, 0, 0] }
const ask: Record<string, V6> = { it: [1.6, 1.6, 1.2, 0, 0, 0], tired: [2.6, 0, .3, 0, 1.6, 0], wide: [0, 2.6, .3, 0, 1.6, 0], cross: [2, 2, 0, 0, 0, 0], cat: [.4, 0, 1.6, 1.2, 0, 0], road: [0, .4, 1.6, 1.2, 0, 0], was: [.8, .8, 2, 0, 1.2, 0], did: [1, 0, 0, 2, 0, 0], not: [0, 0, .3, 2.2, 0, 0], because: [0, 0, 1.6, 1.6, 0, 0], the: [1.4, 1.4, 0, 0, 0, 0] }
export const stories = ['the cat did not cross the road because it was tired', 'the cat did not cross the road because it was wide']
/** head 0 looks for meaning, head 1 looks at the neighbours on the left. */
export function attend(text: string, head: 0 | 1, soft = 1) {
  const ws = words(text), end = ws.at(-1)!, d = 6
  const Q = ws.map(w => w === 'it' ? (end === 'tired' ? [2.6, .2, 1, 0, 0, 0] : [.2, 2.6, 1, 0, 0, 0]) as V6 : ask[w] ?? [.5, .5, .5, .5, .5, 0]), K = ws.map(w => offer[w] ?? [.5, .5, .5, .5, .5, 0])
  // "the" belongs to the noun right after it
  const score = ws.map((w, i) => ws.map((_, j) => head ? -Math.abs(j - (i - 1)) * 1.5 + 2 : sum(Q[i].map((v, k) => v * K[j][k])) / Math.sqrt(d) + (w === 'the' && j === i + 1 ? 2 : 0)))
  return { ws, Q, K, score, weight: score.map(s => softmax(s, soft)) }
}

/* ---------- where a word stands ---------- */
export const wave = (pos: number, i: number, d = 32) => { const a = pos / 10000 ** (2 * Math.floor(i / 2) / d); return i % 2 ? Math.cos(a) : Math.sin(a) }

/* ---------- writing one word at a time ---------- */
const corpus = `the little girl went to the market with her mother . the little boy went to the school with his friend . the old man sat under the big tree . the old woman sat near the river and sang a song .
the cat sat on the mat and looked at the bird . the bird sat on the big tree and sang a song . the dog ran to the river and looked at the fish . the cat ran after the bird but the bird flew away .
the little girl saw a bird in the big tree . the little boy saw a dog near the river . the dog was happy and the boy was happy too . the old man was tired and he went home . the old woman was happy and she sang a sweet song .
the king went to the forest with his friend . the king saw a tiger near the river . the tiger was hungry and it looked at the king . the king ran to the big tree and sat on the big tree . the tiger was tired and it went away .
the girl gave the bird some rice and the bird was happy . the boy gave the dog some milk and the dog was happy . the mother made some tea and the old man was happy . the mother made some rice and the little girl ate it .
one day the little boy went to the forest . one day the old man saw a tiger . one day the king gave the old woman some gold . one night the moon was big and the sky was dark . one night the dog looked at the moon and sang a song .
in the morning the sun was hot and the bird flew away . in the morning the mother went to the market . in the evening the old man sat near the river and looked at the moon . in the evening the little girl ate some rice and went home .`
/** Counts which word follows the last two words, then the last one, then any. Real models learn this from billions of pages. */
export class Writer {
  tri: Record<string, Record<string, number>> = Object.create(null); bi: Record<string, Record<string, number>> = Object.create(null); vocab: string[]; uni: Record<string, number> = Object.create(null); size: number
  constructor() {
    const t = corpus.split(/\s+/); this.size = t.length; const add = (o: Record<string, Record<string, number>>, k: string, w: string) => { const c = o[k] ??= Object.create(null) as Record<string, number>; c[w] = (c[w] ?? 0) + 1 }
    t.forEach((w, i) => { this.uni[w] = (this.uni[w] ?? 0) + 1; if (i) add(this.bi, t[i - 1], w); if (i > 1) add(this.tri, `${t[i - 2]} ${t[i - 1]}`, w) }); this.vocab = Object.keys(this.uni)
  }
  next(text: string[]): { w: string; p: number }[] {
    const a = text.at(-1) ?? '.', b = text.at(-2) ?? '.', T = this.tri[`${b} ${a}`], B = this.bi[a], part = (c: Record<string, number> | undefined, w: string) => c ? (c[w] ?? 0) / sum(Object.values(c)) : 0
    const mix = [T ? .72 : 0, B ? .25 : 0, .03], s = sum(mix); return this.vocab.map(w => ({ w, p: (mix[0] * part(T, w) + mix[1] * part(B, w) + mix[2] * this.uni[w] / this.size) / s })).sort((x, y) => y.p - x.p)
  }
}
/** Temperature makes the list steeper or flatter. Top-k keeps only the best few. */
export function reshape(list: { w: string; p: number }[], heat: number, k: number) {
  const top = list.slice(0, k), q = heat < .05 ? top.map((_, i) => +(i === 0)) : softmax(top.map(t => Math.log(t.p)), heat); return top.map((t, i) => ({ w: t.w, p: q[i], raw: t.p }))
}
export const draw = (list: { p: number }[], u: number) => { let t = u; for (let i = 0; i < list.length; i++) if ((t -= list[i].p) <= 0) return i; return list.length - 1 }
export function tell(w: Writer, start: string[], heat: number, k: number, seed: number, most = 24) { const r = rng(seed), out = [...start]; while (out.length < most) { const l = reshape(w.next(out), heat, k), i = draw(l, r()); out.push(l[i].w); if (l[i].w === '.') break } return out }
export { argmax, clamp, mean }
