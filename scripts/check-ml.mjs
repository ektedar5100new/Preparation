// Every ML topic needs its texts, a cartoon and a picture, and the maths behind the pictures must be right.
import { readFileSync } from 'node:fs'
import * as M from '../src/ml/math.ts'
import * as T from '../src/ml/text.ts'
import { paint, read, scribble } from '../src/ml/cnn.ts'
import { RIGHT, weights } from '../src/ml/digits.ts'
import { families, toonOf, topics } from '../src/ml/index.ts'
import { toons } from '../src/components/toons.ts'
const bad = []; let done = 0
const ok = (name, good, got = '') => { done++; if (!good) bad.push(`${name} ${got}`) }, near = (a, b, e = 1e-6) => Math.abs(a - b) < e, at = (p, c) => p.map(q => +(q.c === c(q)))

// texts
const views = readFileSync(new URL('../src/ml/views.tsx', import.meta.url), 'utf8')
ok('slugs are unique', new Set(topics.map(t => t.slug)).size === topics.length)
for (const t of topics) {
  ok(`${t.slug}: picture`, new RegExp(`(^|[\\s,{])'?${t.slug}'?: \\w+View`).test(views)); ok(`${t.slug}: cartoon`, toons[toonOf(t)]); ok(`${t.slug}: group`, families.some(f => f.id === t.group))
  for (const [k, v] of Object.entries(t)) ok(`${t.slug}: ${k} is empty`, Array.isArray(v) ? v.length && v.flat().every(Boolean) : v)
}

// learning: slopes are compared with a small nudge, answers with a slow but simple way
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / 2 / h
for (const h of M.hills) for (const x of [1, 3.3, 6, 9]) ok(`slope of ${h.name} at ${x}`, near(h.d(x), slope(h.f, x), 1e-3), `${h.d(x)} ${slope(h.f, x)}`)
const dots = Array.from({ length: 12 }, (_, i) => ({ x: i * .8, y: 2 + .6 * i * .8 + Math.sin(i * 9) })), best = M.bestLine(dots)
ok('best line cannot be improved', [[.01, 0], [-.01, 0], [0, .01], [0, -.01]].every(([m, b]) => M.mse(dots, { m: best.m + m, b: best.b + b }) > M.mse(dots, best)))
let line = { m: -1, b: 9 }; for (let i = 0; i < 200; i++) line = M.lineStep(dots, line); ok('small steps reach the best line', near(line.m, best.m, 1e-3) && near(line.b, best.b, 1e-2))
const five = [1, 3, 5, 7, 9].map(x => ({ x, y: 4 + 2 * Math.sin(x * 9) })), curve = M.polyfit(five, 4); ok('a curve of degree 4 meets 5 points', five.every(d => near(curve(d.x), d.y, 1e-4)))
const u = M.study(1).runs.map(r => r.total); ok('error against complexity is a U', M.argmax(u.map(x => -x)) > 0 && M.argmax(u.map(x => -x)) < u.length - 1, u.map(x => x.toFixed(1)))
const w = [.6, -.4, .3, .8, -.5, .7], one = M.tiny({ w, x: [1, .5], y: 1 }); one.g.forEach((g, i) => ok(`blame of weight ${i + 1}`, near(g, slope(v => M.tiny({ w: w.map((a, j) => j === i ? v : a), x: [1, .5], y: 1 }).loss, w[i]), 1e-6)))

// right and wrong answers
const cs = M.people(40, 60), pos = cs.filter(c => c.yes), neg = cs.filter(c => !c.yes), t = M.tally(cs, 50)
ok('the four boxes add up', t.tp + t.fn === 40 && t.fp + t.tn === 60); ok('F1', near(t.f1, 2 * t.tp / (2 * t.tp + t.fp + t.fn))); ok('area under the curve', near(M.roc(cs).area, M.mean(pos.flatMap(p => neg.map(n => p.s > n.s ? 1 : p.s === n.s ? .5 : 0))), 1e-9))

// sorting into groups
const ring = M.sets.ring(), moons = M.sets.moons(), weather = M.sets.weather(), fresh = M.sets.weather(77, 400), all = weather.map((_, i) => i)
ok('one neighbour is the closest point', M.knn(ring, ring[3], 1).near[0].i === 3); ok('SVM with a straight border', M.mean(at(M.sets.two(), (s => q => +(s.at(q) > 0))(M.svm(M.sets.two(), 1)))) === 1); ok('SVM bends around a ring', M.mean(at(ring, (s => q => +(s.at(q) > 0))(M.svm(ring, 5, M.round)))) > .97)
const tree = M.grow(weather, all, 5, 1), wood = M.forest(weather, 25, 5, 1), alone = M.mean(wood.map(f => M.mean(at(fresh, q => M.leafOf(f.tree, q))))), many = M.mean(at(fresh, q => +(M.mean(wood.map(f => M.leafOf(f.tree, q))) > .5)))
ok('every split makes the groups cleaner', tree.every(k => k.f === undefined || k.gain >= -1e-9)); ok('the forest beats its trees', many > alone, `${many} ${alone}`)
const g = M.sets.groups(), km = M.kmeans(g, 4, 1); ok('k-means never gets worse', km.slice(2).every((s, i) => s.cost <= km[i + 1].cost + 1e-6)); const e = M.elbow(g); ok('the elbow is at 4', M.argmax(e.map((x, i) => i && i < e.length - 1 ? (e[i - 1] - x) / (x - e[i + 1]) : 0)) === 3, e.map(Math.round))
ok('DBSCAN finds both moons', M.dbscan(moons, 1, 4).at(-1).g === 1); const h = M.hierarchy(g.slice(0, 14)); ok('merging ends with one group', h.length === 13 && h.at(-1).items.length === 14)
const P = M.pca(M.sets.stretched()); ok('no direction keeps more than PCA', Array.from({ length: 180 }, (_, i) => P.kept(i * Math.PI / 180)).every(k => k <= P.kept(P.best) + 1e-9))
const robot = new M.Learner(); for (let i = 0; i < 9000 && robot.games < 150; i++) if (robot.move(.2)) robot.home(); const [gx, gy] = robot.route().at(-1); ok('the robot reaches the goal', M.MAZE[gy][gx] === 'G')

// networks
for (const [k, size, steps] of [['ring', [2, 4, 1], 300], ['xor', [2, 4, 1], 300], ['moons', [2, 6, 1], 300]]) { const p = M.sets[k](), n = new M.Net(size, 'tanh', 2); for (let i = 0; i < steps; i++) n.step(p, .03); ok(`the network learns ${k}`, n.right(p) > .93, n.right(p)) }
{ const n = new M.Net([2, 4, 1], 'line', 1); for (let i = 0; i < 300; i++) n.step(ring, .03); ok('without activation a ring stays unsolved', n.right(ring) < .8, n.right(ring)) }
const r = M.rng(99); let hit = 0; for (let i = 0; i < 600; i++) hit += M.argmax(read(weights, paint(scribble(i % 10, r))).prob) === i % 10; ok('digits are read', hit / 600 > .97 && RIGHT > .97, hit / 600)
const img = Array.from({ length: 5 }, (_, y) => Array.from({ length: 5 }, (_, x) => +(x > 2))); ok('the edge filter finds the edge', JSON.stringify(M.slide(img, M.filters[0].k)[0]) === '[0,3,3]' && M.slide(img.map(q => q.map(() => 1)), M.filters[0].k).flat().every(v => !v))
const long = [1, 2, 3, 4, 5, 6, 7, 8]; ok('LSTM remembers longer', M.chain('lstm', long).left[7][0] > 5 * M.chain('rnn', long).left[7][0])

// language
const said = [['Book two tickets to Delhi for tomorrow', 0], ['I am hungry, order two pizzas', 1], ['Play a happy song', 2], ['Will it rain in Goa on Sunday?', 3], ['Wake me up at 6 am', 4]]; for (const [s, i] of said) ok(`understands "${s}"`, M.argmax(T.intentOf(s)) === i)
for (const [i, [, xs]] of T.mails.entries()) for (const x of xs) ok(`spam or not: ${x}`, T.spam.guess(T.words(x))[i] > .5)
const f = T.tfidf('rocket team'); ok('search finds the rocket', M.argmax(f.score) === 2 && f.idf.the === 0)
ok('sums with words', T.sumsOf.map(s => T.analogy(...s).word).join() === 'queen,Delhi,played,girl', T.sumsOf.map(s => T.analogy(...s).word))
const [tired, wide] = T.stories.map(s => T.attend(s, 0)); ok('“it” finds the right word', tired.ws[M.argmax(tired.weight[8])] === 'cat' && wide.ws[M.argmax(wide.weight[8])] === 'road'); ok('attention adds up to 1', [tired, wide].every(a => a.weight.every(q => near(M.sum(q), 1))))
const stamp = p => Array.from({ length: 32 }, (_, i) => T.wave(p, i)); ok('every place has its own stamp', new Set(Array.from({ length: 40 }, (_, p) => stamp(p).map(v => v.toFixed(4)).join())).size === 40)
const W = new T.Writer(), l = W.next(['the', 'little']); for (const heat of [0, .5, 1, 2]) ok(`chances add up at ${heat}`, near(M.sum(T.reshape(l, heat, 6).map(x => x.p)), 1)); ok('cold always picks the best', T.reshape(l, 0, 6)[0].p === 1); ok('top-k cuts the list', T.reshape(l, 1, 2).length === 2)

console.log(`${done - bad.length} of ${done} checks passed for ${topics.length} machine learning pictures`); bad.forEach(b => console.log('  ✗', b)); process.exit(bad.length ? 1 : 0)
