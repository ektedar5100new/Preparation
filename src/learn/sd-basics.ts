import { Scene, type Shot, type Tone } from './scene.ts'
import type { LearnQ } from './types.ts'

const shots = (f: (s: Scene) => void): Shot[] => { const s = new Scene(); f(s); return s.shots }
/** The opening scene of the section: one small app grows until it serves a whole country. */
export const growth = () => shots(s => {
  s.node('u', 'user', 50, 155, 'Users', { sub: '100' }).node('s1', 'server', 215, 155, 'Server').link('u', 's1').fly('open app', 'a', 'u', 's1')
    .say(1, '100 users. One server runs the app and also keeps the data. Simple, cheap, and good enough.')
  s.set('u', { sub: '10,000' }).set('s1', { x: 200 }).node('db', 'db', 400, 155, 'Database').link('s1', 'db').fly('open app', 'a', 'u', 's1', 'db')
    .say(2, '10,000 users. Move the data to its own machine, so the app and the database can grow separately.')
  s.set('u', { sub: '1 lakh', tone: 'o' }).set('s1', { x: 235, y: 65 }).node('lb', 'lb', 140, 155, 'Balancer').node('s2', 'server', 235, 245, 'Server 2').del('u>s1').link('u', 'lb').link('lb', 's1').link('lb', 's2').link('s2', 'db').fly('A', 'a', 'u', 'lb', 's1').fly('B', 'b', 'u', 'lb', 's2')
    .say(3, '1 lakh users. One server is not enough. A load balancer shares the work between several servers.')
  s.set('u', { sub: '10 lakh', tone: undefined }).set('db', { y: 235 }).node('c', 'cache', 400, 75, 'Cache', { tone: 'g' }).link('s1', 'c').link('s2', 'c').fly('hit', 'g', 's1', 'c').fly('hit', 'g', 's2', 'c')
    .say(4, '10 lakh users. The database is tired of the same questions. A cache in memory answers the popular ones.')
  s.set('u', { sub: '1 crore' }).tone(undefined, 'c').set('c', { x: 340, y: 60 }).set('db', { x: 340, y: 235 }).node('d2', 'db', 420, 235, 'Copy', { tone: 'g' }).node('cdn', 'cloud', 50, 50, 'CDN', { tone: 'g' }).link('u', 'cdn').link('db', 'd2').fly('data', 'g', 'db', 'd2').fly('image', 'g', 'cdn', 'u')
    .say(5, '1 crore users. Copies of the database take the reads, and a CDN serves images from a city near you.')
  s.tone(undefined, 'd2', 'cdn').node('q', 'queue', 420, 45, 'Queue', { tone: 'g' }).link('s1', 'q').node('w', 'worker', 420, 150, 'Worker', { tone: 'g' }).link('q', 'w', { arrow: true }).fly('email', 'o', 's1', 'q', 'w')
    .say(6, 'Slow jobs such as emails go into a queue, and workers do them later. This is the picture behind most big apps.')
})
export const growthSteps = ['One server does everything', 'Give the database its own machine', 'Add servers behind a load balancer', 'Add a cache for popular data', 'Add database copies and a CDN', 'Move slow work to a queue']

const url = () => shots(s => {
  s.node('you', 'phone', 60, 160, 'Your browser').node('dns', 'book', 230, 65, 'DNS').node('web', 'server', 390, 120, 'Web server').node('db', 'db', 390, 240, 'Database').link('you', 'dns').link('you', 'web').link('web', 'db')
    .say(1, 'You type shop.example and press Enter. The browser knows the name, but not the address.')
  s.fly('shop.example?', 'a', 'you', 'dns').say(1, 'It looks in its own cache first. If the answer is not there, it asks DNS, the phone book of the internet.')
  s.fly('203.0.113.7', 'g', 'dns', 'you').set('you', { sub: '203.0.113.7' }).say(1, 'DNS sends back an IP address. Now the browser knows which machine to call.')
  s.fly('SYN', 'b', 'you', 'web').say(2, 'TCP handshake, part 1: “Can we talk?”')
  s.fly('SYN-ACK', 'b', 'web', 'you').say(2, 'Part 2: “Yes, I hear you. Do you hear me?”')
  s.fly('ACK', 'b', 'you', 'web').say(2, 'Part 3: “I do.” The connection is open.')
  s.node('key', 'lock', 225, 215, 'TLS', { tone: 'g' }).fly('certificate', 'g', 'web', 'you').say(3, 'HTTPS adds TLS. The server proves who it is, and both sides agree on a secret key. Nobody in between can read the messages.')
  s.tone(undefined, 'key').fly('GET /', 'a', 'you', 'web').say(4, 'Now the real request goes out: GET / means “give me the home page”.')
  s.fly('products?', 'a', 'web', 'db').say(4, 'The server runs its code and asks the database for what it needs.')
  s.fly('rows', 'g', 'db', 'web').say(4, 'The database returns the rows, and the server builds the reply.')
  s.fly('200 OK + HTML', 'g', 'web', 'you').say(5, 'The reply comes back with status 200 and the HTML.')
  s.tone('g', 'you').set('you', { sub: 'page is ready' }).fly('CSS', 'b', 'web', 'you').fly('images', 'b', 'web', 'you').say(5, 'The browser reads the HTML, fetches CSS, JavaScript and images, and draws the page.')
})

const scaling = (m: number) => shots(s => {
  s.node('u', 'user', 60, 150, 'Users', { sub: '1,000' })
  if (!m) {
    s.node('v', 'server', 290, 150, 'Server', { sub: '4 GB RAM' }).link('u', 'v').bar('l', 235, 235, 110, .4, 'load 40%', 'g').say(1, 'One server, 1,000 users. It is relaxed.')
    s.set('u', { sub: '5,000' }).tone('o', 'v').bar('l', 235, 235, 110, .97, 'load 97%', 'r').fly('req', 'o', 'u', 'v').fly('req', 'o', 'u', 'v').fly('req', 'o', 'u', 'v').say(1, 'Users grow five times. The server is almost full, and replies get slow.')
    s.set('v', { z: 1.7, sub: '32 GB RAM', tone: 'g' }).bar('l', 235, 250, 110, .3, 'load 30%', 'g').say(2, 'Scale up: buy a bigger machine. No code changes, so this is the easy first step.')
    s.set('u', { sub: '50,000' }).tone('o', 'v').bar('l', 235, 250, 110, 1, 'load 100%', 'r').say(3, 'Growth goes on, but machines have a biggest size, and the big ones cost a lot more.')
    s.tone('r', 'v').set('v', { sub: 'down' }).bar('l', 235, 250, 110, 0, 'nobody is served', 'r').fly('req', 'r', 'u', 'v').say(4, 'If this one machine stops, the whole app stops. That is a single point of failure.')
  } else {
    s.node('lb', 'lb', 180, 150, 'Load balancer').node('a', 'server', 340, 55, 'Server 1').link('u', 'lb').link('lb', 'a').fly('req', 'a', 'u', 'lb', 'a').say(1, 'Start with one normal server behind a load balancer.')
    s.set('u', { sub: '5,000' }).node('b', 'server', 340, 150, 'Server 2', { tone: 'g' }).link('lb', 'b').fly('1', 'a', 'u', 'lb', 'a').fly('2', 'b', 'u', 'lb', 'b').say(2, 'Scale out: add a second machine of the same kind. Each one gets half of the work.')
    s.set('u', { sub: '50,000' }).tone(undefined, 'b').node('c', 'server', 340, 245, 'Server 3', { tone: 'g' }).link('lb', 'c').fly('1', 'a', 'u', 'lb', 'a').fly('2', 'b', 'u', 'lb', 'b').fly('3', 'g', 'u', 'lb', 'c').say(3, 'More users? Add more machines. There is no fixed limit.')
    s.tone(undefined, 'c').tone('r', 'b').link('lb', 'b', { tone: 'x', dash: true }).fly('1', 'a', 'u', 'lb', 'a').fly('2', 'g', 'u', 'lb', 'c').say(4, 'Server 2 dies. The others carry on, and users hardly notice.')
    s.tone('x', 'b').node('r', 'cache', 430, 150, 'Sessions', { tone: 'g', z: .8 }).link('a', 'r').link('c', 'r').say(4, 'The price: servers must be stateless. Logins and carts live in a shared store, not inside one server.')
  }
})

/** Six requests, two of them slow. The rule decides who gets the next one. */
const balancer = (m: number) => shots(s => {
  const cost = [6, 1, 2, 6, 1, 1], ids = ['s1', 's2', 's3'], jobs: { id: string; n: number; left: number }[] = [], got = [0, 0, 0]
  s.node('u', 'user', 50, 150, 'Users').node('lb', 'lb', 165, 150, 'Balancer', { sub: m ? 'fewest active' : 'take turns' }).link('u', 'lb')
  ids.forEach((id, i) => s.node(id, 'server', 310, 50 + i * 100, `Server ${i + 1}`, { dock: 'r' }).link('lb', id))
  const active = (i: number) => jobs.filter(j => j.n === i).length, show = () => ids.forEach((id, i) => s.set(id, { tone: active(i) > 1 ? 'o' : undefined }))
  s.say(1, m ? 'Rule: send each request to the server with the fewest active requests.' : 'Rule: server 1, server 2, server 3, then server 1 again.')
  let turn = 0
  cost.forEach((c, k) => {
    for (const j of [...jobs]) if (--j.left <= 0) { s.del(j.id); jobs.splice(jobs.indexOf(j), 1) }
    const n = m ? [0, 1, 2].reduce((b, i) => active(i) < active(b) ? i : b, 0) : turn++ % 3, busy = active(n), id = `r${k + 1}`
    jobs.push({ id, n, left: c }); got[n]++; s.put(id, `R${k + 1}`, c > 4 ? 'o' : 'a', 'u', 'lb', ids[n]); show()
    s.say(2, `R${k + 1} ${c > 4 ? 'is a slow request. It' : ''} goes to server ${n + 1}, which has ${busy} active.${!m && busy ? ' It is still busy, but its turn came.' : ''}`)
  })
  const most = Math.max(...[0, 1, 2].map(active))
  s.say(3, m ? `Both slow requests are on different servers. The busiest server has ${most} active.` : `Both slow requests landed on server 1, because taking turns ignores how busy a server is.`)
  jobs.filter(j => j.n === 1).forEach(j => { s.del(j.id); jobs.splice(jobs.indexOf(j), 1) })
  s.tone('r', 's2').link('lb', 's2', { tone: 'r', dash: true }).fly('OK?', 'r', 'lb', 's2').say(4, 'The balancer sends a small health check every few seconds. Server 2 does not answer.')
  s.tone('x', 's2').link('lb', 's2', { tone: 'x', dash: true }).fly('R7', 'g', 'u', 'lb', 's3').say(4, 'Server 2 leaves the list. New requests go only to healthy servers, until it comes back.')
})

const caching = () => shots(s => {
  const keep: string[] = [], cap = 2; let hit = 0, miss = 0
  s.node('app', 'server', 70, 150, 'App').node('c', 'cache', 245, 70, 'Cache', { sub: 'about 1 ms' }).node('db', 'db', 245, 225, 'Database', { sub: 'about 50 ms' }).link('app', 'c').link('app', 'db')
  const draw = () => {
    for (const k of 'ABC') if (!keep.includes(k) && s.has(`k${k}`)) s.del(`k${k}`)
    keep.forEach((k, i) => s.box(`k${k}`, 320, 45 + i * 34, 110, 28, `Phone ${k}`, i === keep.length - 1 ? 'g' : {}))
    s.text('n', 385, 200, `hits ${hit}`, 'g').text('n2', 385, 222, `misses ${miss}`, 'o')
  }
  s.box('slot0', 320, 45, 110, 28, '', { dash: true }).box('slot1', 320, 79, 110, 28, '', { dash: true }); draw()
  s.say(1, 'The cache is small and lives in memory. This one has room for two products.')
  const read = (k: string, first = false) => {
    if (keep.includes(k)) {
      keep.push(...keep.splice(keep.indexOf(k), 1)); hit++; draw(); s.fly(`${k}?`, 'a', 'app', 'c').say(3, `Read ${k}. It is in the cache.`)
      s.tone('g', 'c').fly(`${k}`, 'g', 'c', 'app').say(3, 'Cache hit. About 1 ms, and the database did nothing.'); s.tone(undefined, 'c'); return
    }
    miss++; s.fly(`${k}?`, 'a', 'app', 'c').say(1, `Read ${k}. The app always asks the cache first.`)
    s.tone('o', 'db').fly(`${k}?`, 'o', 'app', 'db').say(2, 'Cache miss. Only now does it ask the database.')
    const out = keep.length === cap ? keep.shift() : ''; keep.push(k); s.tone(undefined, 'db'); draw()
    s.fly(k, 'g', 'db', 'app', 'c').say(out ? 4 : 2, out ? `The cache is full, so ${out} leaves. It was used the longest time ago. This rule is called LRU.` : `The app returns ${k} and leaves a copy in the cache for next time.`)
    if (first) return
  }
  read('A', true); read('A'); read('B'); read('A'); read('C')
  s.fly('new price', 'o', 'app', 'db').say(5, 'The price of A changes. The app writes it to the database.')
  keep.splice(keep.indexOf('A'), 1); draw(); s.fly('delete A', 'r', 'app', 'c').say(5, 'Then it deletes A from the cache, so nobody sees the old price. The next read brings the new one.')
})

const cdn = () => shots(s => {
  s.node('o', 'server', 60, 150, 'Main server', { sub: 'in the USA' }).node('e1', 'cloud', 265, 70, 'Mumbai edge').node('e2', 'cloud', 265, 230, 'Chennai edge').node('u1', 'phone', 405, 50, 'Asha').node('u2', 'phone', 405, 250, 'Ravi').link('o', 'e1').link('o', 'e2').link('u1', 'e1').link('u2', 'e2')
    .say(1, 'The main server is far away. A CDN keeps small servers, called edges, in many cities.')
  s.fly('logo.png?', 'a', 'u1', 'e1').say(2, 'Asha opens the site. DNS sends the request to the nearest edge, Mumbai.')
  s.tone('o', 'e1').fly('logo.png?', 'o', 'e1', 'o').say(2, 'It is the first time, so Mumbai does not have the file. It asks the main server once.')
  s.fly('logo.png', 'g', 'o', 'e1', 'u1').tone('g', 'e1').box('f1', 222, 120, 86, 22, 'logo.png', 'g').set('u1', { sub: '250 ms' }).say(3, 'Asha gets the file, and Mumbai keeps a copy.')
  s.node('u3', 'phone', 405, 152, 'Meena', { tone: 'g', z: .8, dock: 'l' }).link('u3', 'e1').fly('logo.png', 'g', 'e1', 'u3').set('u3', { sub: '15 ms' }).say(4, 'Meena, also in Mumbai, gets it from the edge. No trip across the ocean.')
  s.fly('logo.png?', 'a', 'u2', 'e2').say(4, 'Chennai has its own copy to fetch the first time. After that it is fast there too.')
  s.box('f1', 222, 120, 86, 22, 'logo.v2.png', { tone: 'b', fs: 12 }).fly('logo.v2.png', 'b', 'o', 'e1').say(5, 'New logo? Give the file a new name, such as logo.v2.png. Then no edge can serve the old one by mistake.')
})

const sqlno = (m: number) => shots(s => {
  if (!m) {
    s.text('t1', 105, 32, 'users').text('t2', 345, 32, 'orders')
    const u = [['1', 'Asha'], ['2', 'Ravi']], o = [['71', '1', '₹500'], ['72', '2', '₹900'], ['73', '1', '₹250']]
    ;['id', 'name'].forEach((h, i) => s.box(`uh${i}`, 25 + i * 80, 45, 78, 26, h, { tone: 'x' })); u.forEach((r, j) => r.forEach((c, i) => s.box(`u${j}${i}`, 25 + i * 80, 73 + j * 28, 78, 26, c)))
    ;['id', 'user_id', 'total'].forEach((h, i) => s.box(`oh${i}`, 240 + i * 70, 45, 68, 26, h, { tone: 'x' })); o.forEach((r, j) => r.forEach((c, i) => s.box(`o${j}${i}`, 240 + i * 70, 73 + j * 28, 68, 26, c)))
    s.say(1, 'SQL keeps data in tables. Every row has the same columns, and the columns are fixed first.')
    s.tone('g', 'u00', 'o01', 'o21').say(2, 'Tables point to each other. user_id 1 in orders is Asha in users.')
    s.tone('g', 'u01', 'o02', 'o22').box('q', 25, 185, 410, 30, 'SELECT name, SUM(total) ... JOIN ... GROUP BY', { tone: 'a', fs: 14 }).box('ans', 150, 225, 160, 30, 'Asha  ₹750', 'g').say(2, 'So one query can join them: Asha has spent ₹750.')
    s.del('ans').tone(undefined, 'u00', 'o01', 'o21', 'u01', 'o02', 'o22').box('q', 25, 185, 410, 30, 'BEGIN    take ₹500    give ₹500    COMMIT', { tone: 'o', fs: 14 }).text('w', 230, 240, 'both happen, or none', 'g').say(3, 'Transactions keep money safe. Either both changes are saved, or none of them.')
    s.box('q', 25, 185, 410, 30, 'Banking, orders, bookings, inventory', { tone: 'g', fs: 15 }).set('w', { t: 'choose SQL when data must be exactly right' }).say(4, 'Choose SQL when data is connected and must be exactly right. PostgreSQL and MySQL are the usual names.')
  } else {
    s.box('d1', 25, 35, 195, 100).text('a1', 40, 57, 'name: Asha', { at: 's' }).text('a2', 40, 82, 'city: Pune', { at: 's' }).text('a3', 40, 107, 'orders: [500, 250]', { at: 's' }).say(1, 'A document database keeps one whole object together. Orders sit inside the user, so no join is needed.')
    s.box('d2', 240, 35, 195, 100, '', 'b').text('b1', 255, 57, 'name: Ravi', { at: 's' }).text('b2', 255, 82, 'gst: 29ABC', { at: 's', tone: 'b' }).text('b3', 255, 107, 'shop: true', { at: 's', tone: 'b' }).say(2, 'The next document can have different fields. You do not need to change a table first.')
    ;[0, 1, 2].forEach(i => s.node(`n${i}`, 'db', 90 + i * 140, 235, `Machine ${i + 1}`)); s.tone(undefined, 'd2').fly('Asha', 'a', 'd1', 'n0').fly('Ravi', 'b', 'd2', 'n2').say(3, 'The key decides the machine. More data? Add machines. This is why NoSQL spreads so easily.')
    s.tone('o', 'n0').fly('likes = 12?', 'o', 'n0', 'n1').say(3, 'The price: many NoSQL stores update copies a moment later, so a read can be slightly old.')
    s.tone(undefined, 'n0').tone('g', 'n0', 'n1', 'n2').say(4, 'Choose NoSQL for huge, simple reads and writes: chats, carts, sessions, logs. MongoDB, Cassandra, DynamoDB and Redis are examples.')
  }
})

const replication = () => shots(s => {
  s.node('app', 'server', 55, 150, 'App').node('L', 'db', 220, 150, 'Leader', { sub: 'price 100' }).node('f1', 'db', 385, 65, 'Follower 1', { sub: 'price 100' }).node('f2', 'db', 385, 225, 'Follower 2', { sub: 'price 100' }).link('app', 'L').link('L', 'f1').link('L', 'f2').say(1, 'Three copies of the same data. One is the leader, the others follow it.')
  s.fly('price = 90', 'o', 'app', 'L').set('L', { sub: 'price 90', tone: 'g' }).say(1, 'Every write goes to the leader only. That way there is one order of changes.')
  s.fly('90', 'g', 'L', 'f1').set('f1', { sub: 'price 90', tone: 'g' }).set('f2', { tone: 'o' }).say(2, 'The leader sends the change to its followers. Follower 2 is a little slow.')
  s.link('app', 'f2', { dash: true }).fly('price?', 'a', 'app', 'f2').say(3, 'Reads can go to any copy, so three machines share the read work. This read goes to follower 2.')
  s.fly('100', 'r', 'f2', 'app').say(3, 'It answers 100, which is old. This is replication lag. If a user must see their own change, read from the leader.')
  s.fly('90', 'g', 'L', 'f2').tone(undefined, 'L', 'f1').set('f2', { sub: 'price 90', tone: 'g' }).say(2, 'A moment later follower 2 catches up. All copies agree again.')
  s.tone(undefined, 'f2').tone('r', 'L').set('L', { sub: 'down' }).del('app>f2').say(4, 'The leader crashes. Nobody can write for a moment.')
  s.set('f1', { t: 'New leader', tone: 'g' }).tone('x', 'L').link('app', 'f1').link('f1', 'f2').del('app>L', 'L>f1', 'L>f2').fly('price = 85', 'g', 'app', 'f1', 'f2').set('f1', { sub: 'price 85' }).set('f2', { sub: 'price 85' }).say(4, 'Follower 1 is promoted to leader, and writes continue. This is failover.')
})

const sharding = () => shots(s => {
  const users = [14, 27, 33, 40, 52, 66]
  s.node('one', 'db', 230, 150, 'One database', { tone: 'o', z: 1.5, sub: '2 TB, very slow' }).say(1, 'One database has grown too big. Copies do not help here, because every copy is just as big.')
  s.del('one').node('r', 'lb', 230, 65, 'Router'); [0, 1, 2].forEach(i => s.node(`d${i}`, 'db', 80 + i * 150, 170, `Shard ${i}`).link('r', `d${i}`)); s.say(1, 'Cut the rows into three parts. Each part, a shard, lives on its own machine.')
  const n = [0, 0, 0]
  users.forEach((u, k) => { const d = u % 3, id = `u${u}`; s.put(id, String(u), 'a', 'r', [40 + d * 150 + n[d] * 40, 255]); n[d]++; if (k < 3) s.say(2, `User ${u}: ${u} % 3 = ${d}, so this user lives on shard ${d}.`) })
  s.say(2, 'The other users follow the same rule. user_id is the shard key.')
  s.tone('g', 'd1').fly('user 40?', 'g', [230, 20], 'r', 'd1').say(3, 'Find user 40. 40 % 3 = 1, so only shard 1 has to work.')
  s.tone('o', 'd0', 'd1', 'd2').fly('city?', 'o', 'r', 'd0').fly('city?', 'o', 'r', 'd1').fly('city?', 'o', 'r', 'd2').say(4, 'Find everyone in Pune. The city is not the key, so all shards must be asked. That is slow.')
  s.tone(undefined, 'd0', 'd1').tone('r', 'd2').fly('star', 'r', 'r', 'd2').fly('star', 'r', 'r', 'd2').fly('star', 'r', 'r', 'd2').say(5, 'A very famous user makes one shard hot while the others rest. Choose a key that spreads the traffic, not only the rows.')
})

const place = (deg: number, r: number, cx = 175, cy = 158): [number, number] => [Math.round(cx + r * Math.sin(deg * Math.PI / 180)), Math.round(cy - r * Math.cos(deg * Math.PI / 180))]
const keys: [string, number][] = [['a', 20], ['b', 65], ['c', 110], ['d', 155], ['e', 200], ['f', 250], ['g', 290], ['h', 335]]
const colours: Tone[] = ['b', 'g', 'o', 'a']
export const moved = { mod: 0, ring: 0 }
const ring = (m: number) => shots(s => {
  if (!m) {
    const hash = keys.map(([k], i) => [k, 12 + i * 5] as const), col = (n: number, i: number) => 60 + i * (n === 3 ? 170 : 113)
    const lay = (n: number) => { const c = Array(n).fill(0); hash.forEach(([k, h]) => { const i = h % n; s.put(`k${k}`, `${k}: ${h}`, colours[i], [col(n, i), 135 + c[i]++ * 32]) }) }
    ;[0, 1, 2].forEach(i => s.node(`n${i}`, 'server', col(3, i), 60, `Server ${i}`)); s.say(1, 'Three cache servers. Each key has a number, its hash.')
    lay(3); s.say(2, 'The simple rule: server = hash % 3. Key a has hash 12, so it goes to server 0.')
    const was = Object.fromEntries(hash.map(([k, h]) => [k, h % 3])); let c = 0; hash.forEach(([k, h]) => { if (was[k] !== h % 4) c++ }); moved.mod = c
    ;[0, 1, 2].forEach(i => s.set(`n${i}`, { x: col(4, i) })); s.node('n3', 'server', col(4, 3), 60, 'Server 3', { tone: 'g' }); hash.forEach(([k], i) => s.put(`k${k}`, `${k}: ${hash[i][1]}`, 'x', [col(4, was[k]), 135 + hash.slice(0, i).filter(([q]) => was[q] === was[k]).length * 32])); s.say(3, 'Traffic grows, so we add one server. The rule is now hash % 4.')
    lay(4); s.say(3, `Look how many keys jump. ${c} of 8 keys now belong to another server.`)
    s.tone('o', 'n0', 'n1', 'n2', 'n3').text('w', 230, 290, `${c} of 8 keys moved`, 'r').say(3, 'Those keys are all cache misses at the same time, and the database gets flooded.')
    return
  }
  const S: [string, number][] = [['S1', 40], ['S2', 170], ['S3', 270]], own = (deg: number) => { const c = [...S].sort((x, y) => x[1] - y[1]); return (c.find(x => x[1] >= deg) ?? c[0])[0] }
  const tone: Record<string, Tone> = { S1: 'b', S2: 'g', S3: 'o', S4: 'a' }, put = ([n, d]: [string, number]) => { const [x, y] = place(d, 100); s.box(n, x - 19, y - 14, 38, 28, n, tone[n]) }
  s.ring('ring', 175, 158, 100); S.forEach(put); s.say(1, 'Bend the numbers into a ring. Each server gets a place on it.')
  const list = () => S.forEach(([n], i) => s.text(`l${n}`, 385, 75 + i * 34, `${n}: ${keys.filter(k => own(k[1]) === n).map(k => k[0]).join(' ') || 'none'}`, tone[n]))
  keys.forEach(([k, d]) => { const [x, y] = place(d, 62); s.box(`k${k}`, x - 11, y - 11, 22, 22, k, tone[own(d)]) }); s.say(1, 'Keys get a place on the same ring, using the same hash.')
  const [cx, cy] = place(110, 62); s.fly('c', 'g', [cx, cy], place(140, 80), 'S2'); list(); s.say(2, 'Walk clockwise from a key. The first server you meet owns it. Key c belongs to S2.')
  const was = Object.fromEntries(keys.map(([k, d]) => [k, own(d)])); S.push(['S4', 220]); put(S[3]); const go = keys.filter(([k, d]) => own(d) !== was[k]); moved.ring = go.length
  keys.forEach(([k, d]) => s.set(`k${k}`, { tone: tone[own(d)] })); list(); s.say(3, `Add server S4. Only ${go.length} of 8 keys moves: ${go.map(g => g[0]).join(', ')}. Everyone else stays.`)
  S.splice(S.findIndex(x => x[0] === 'S1'), 1); s.del('S1', 'lS1'); keys.forEach(([k, d]) => s.set(`k${k}`, { tone: tone[own(d)] })); list(); s.say(4, 'S1 dies. Its keys slide to the next server on the ring, and the rest do not move.')
  s.text('v', 385, 210, 'virtual nodes:').text('v2', 385, 232, 'many small spots').text('v3', 385, 254, 'per server').say(4, 'S2 now has a lot of work. Real systems give every server many spots on the ring, so the load stays even.')
})

const cap = (m: number) => shots(s => {
  s.node('A', 'db', 130, 150, 'Mumbai', { sub: 'balance 500' }).node('B', 'db', 330, 150, 'Delhi', { sub: 'balance 500' }).link('A', 'B').node('u', 'user', 130, 40, '', { z: .8 }).node('v', 'user', 330, 40, '', { z: .8 }).link('u', 'A').link('v', 'B').say(1, 'Two copies of one bank balance, in two cities. The wire keeps them equal.')
  s.link('A', 'B', { tone: 'r', dash: true, t: 'cut' }).tone('o', 'A', 'B').say(1, 'The wire breaks. This is a partition, and in a real network it will happen one day.')
  s.fly('−200', 'o', 'u', 'A').say(2, 'Now someone in Mumbai takes out 200. Delhi cannot hear about it. What should the system do?')
  if (!m) {
    s.tone('r', 'A').fly('try again later', 'r', 'A', 'u').say(3, 'Choose consistency: Mumbai refuses the change, because it cannot tell Delhi.')
    s.fly('500', 'g', 'B', 'v').text('t', 230, 265, 'always right, sometimes closed', 'g').say(3, 'Nobody ever sees a wrong balance. The price is that some users get an error for a while.')
    s.link('A', 'B').set('A', { tone: 'g', sub: 'balance 300' }).set('B', { tone: 'g', sub: 'balance 300' }).fly('−200', 'g', 'u', 'A', 'B').say(4, 'The wire is fixed and the change goes through on both sides. Banks, bookings and stock choose this. We call it CP.')
  } else {
    s.set('A', { tone: 'g', sub: 'balance 300' }).fly('done', 'g', 'A', 'u').say(3, 'Choose availability: Mumbai accepts the change and answers at once.')
    s.fly('balance?', 'a', 'v', 'B').say(3, 'At the same time someone asks Delhi.')
    s.fly('500', 'r', 'B', 'v').text('t', 230, 265, 'always open, sometimes old', 'o').say(3, 'Delhi answers with 500, which is old. Nobody got an error, but the answer was wrong for a moment.')
    s.link('A', 'B').fly('300', 'g', 'A', 'B').set('B', { tone: 'g', sub: 'balance 300' }).say(4, 'The wire is fixed and Delhi catches up. Likes, views and feeds choose this. We call it AP, with eventual consistency.')
  }
})

const queue = (m: number) => shots(s => {
  if (!m) {
    s.node('u', 'user', 45, 150, 'You').node('o', 'server', 175, 150, 'Order service').node('e', 'file', 380, 50, 'Invoice').node('m', 'bell', 380, 145, 'SMS').node('l', 'shop', 380, 240, 'Seller').link('u', 'o').link('o', 'e').link('o', 'm').link('o', 'l').fly('order', 'a', 'u', 'o').say(1, 'You place an order. The order service must also make an invoice, send an SMS and tell the seller.')
    s.set('o', { sub: '1 s' }).fly('make', 'a', 'o', 'e').say(1, 'It calls the invoice service and waits.')
    s.set('o', { sub: '2 s' }).fly('send', 'a', 'o', 'm').say(1, 'Then it calls the SMS service and waits again. You still see a spinner.')
    s.tone('r', 'm', 'o').set('o', { sub: 'stuck' }).fly('failed', 'r', 'm', 'o', 'u').say(2, 'The SMS service is down, so your order fails. An SMS should never stop an order.'); return
  }
  s.node('u', 'user', 45, 95, 'You').node('o', 'server', 150, 95, 'Order service').box('q', 220, 78, 110, 36, '', { cap: 'Queue' }).node('w1', 'worker', 415, 50, 'Worker 1').node('w2', 'worker', 415, 160, 'Worker 2').link('u', 'o').link('o', 'q').link('q', 'w1').link('q', 'w2')
  s.put('m1', 'SMS', 'o', 'o', [275, 96]).fly('order', 'a', 'u', 'o').say(3, 'The order service saves the order and drops a message into a queue.')
  s.tone('g', 'u').fly('order placed', 'g', 'o', 'u').say(3, 'You get your answer at once. The slow work happens behind your back.')
  s.tone(undefined, 'u').go('m1', 'w1').tone('g', 'w1').say(4, 'A worker takes the message and sends the SMS.')
  s.del('m1').tone(undefined, 'w1'); [0, 1, 2, 3].forEach(i => s.box(`x${i}`, 222 + i * 27, 82, 24, 28, String(i + 1), 'o')); s.tone('o', 'q').say(4, 'Diwali sale. Orders arrive faster than workers can work. The queue simply gets longer and nothing is lost.')
  s.del('x0', 'x1').tone(undefined, 'q').fly('1', 'g', 'q', 'w1').fly('2', 'g', 'q', 'w2').say(4, 'Add more workers and the queue gets shorter again.')
  s.del('x2').tone('r', 'w2').fly('3', 'r', 'q', 'w2').say(5, 'Worker 2 crashes in the middle of message 3. It never said “done”.')
  s.tone('x', 'w2').fly('3 again', 'g', 'q', 'w1').box('d', 220, 225, 130, 36, 'dead letters', { tone: 'r' }).link('q', 'd', { dash: true, arrow: true }).say(5, 'So the queue gives message 3 to someone else. A message that fails many times goes to a dead letter queue for a human to check.')
})

const micro = (m: number) => shots(s => {
  const parts = ['Search', 'Cart', 'Payment']
  if (!m) {
    s.box('app', 90, 40, 280, 110, '', { cap: 'One app, one deploy' }); parts.forEach((p, i) => s.box(p, 102 + i * 88, 75, 80, 40, p)); s.node('db', 'db', 230, 230, 'One database').link('app', 'db').say(1, 'A monolith: all features are in one program with one database. Simple to build, test and run.')
    s.fly('call', 'g', 'Cart', 'Payment').tone('g', 'Cart', 'Payment').say(1, 'Features talk with a normal function call. That is fast and cannot get lost on a network.')
    s.tone(undefined, 'Cart').tone('r', 'Payment').say(2, 'A memory leak appears in Payment.')
    s.tone('r', 'app', 'Search', 'Cart').say(2, 'It is one program, so Search and Cart go down too.')
    s.tone(undefined, 'app', 'Cart', 'Payment').tone('o', 'Search').say(3, 'Only Search is busy, but you must copy the whole app to scale it. For a small team this is still the best start.'); return
  }
  parts.forEach((p, i) => { const x = 80 + i * 150; s.node(p, (['server', 'shop', 'bank'] as const)[i], x, 110, p).node(`d${i}`, 'db', x, 235, `${p} data`, { z: .8 }).link(p, `d${i}`) }); s.box('gw', 130, 15, 200, 30, 'API gateway', 'b'); parts.forEach(p => s.link('gw', p)); s.say(1, 'Microservices: each feature is its own program with its own data. A gateway is the front door.')
  s.fly('pay', 'a', 'Cart', 'Payment').link('Cart', 'Payment').say(1, 'Now features talk over the network. That is slower, and a call can fail.')
  s.tone('r', 'Payment').fly('search', 'g', 'gw', 'Search').say(2, 'Payment crashes. People can still search and fill the cart.')
  s.tone(undefined, 'Payment').tone('g', 'Search').set('Search', { x: 45 }).set('d0', { x: 80 }).node('S2', 'server', 118, 110, 'copy', { tone: 'g' }).link('gw', 'S2').link('S2', 'd0').say(3, 'Search is busy, so copy only Search. Each team can also release on its own day.')
  s.tone(undefined, 'Search', 'S2').tone('o', 'd1', 'd2').fly('order + money?', 'o', 'd1', 'd2').say(4, 'The hard part: one order now touches two databases. You need retries, sagas, tracing and good monitoring.')
})

const realtime = (m: number) => shots(s => {
  s.node('p', 'phone', 80, 140, 'Your app').node('v', 'server', 380, 140, 'Server').link('p', 'v', m === 2 ? { dash: true } : {}); let n = 0
  const c = (t = '') => s.text('n', 230, 250, `requests: ${n}${t}`, n > 3 ? 'r' : 'g')
  if (!m) {
    c(); s.say(1, 'You wait for a new message. With polling, the app asks again and again.')
    for (const k of [1, 2, 3]) { n++; c(); s.fly('anything new?', 'a', 'p', 'v').say(2, `Request ${n}. ${k === 1 ? 'The app asks every few seconds.' : 'It asks again.'}`); if (k < 3) s.fly('no', 'x', 'v', 'p').say(2, 'Nothing new. That trip was wasted.') }
    s.tone('g', 'p').fly('Hi!', 'g', 'v', 'p').say(3, 'At last there is a message, but it waited on the server until the app asked.')
    c(', mostly empty'); s.say(4, 'Easy to build and fine for a cricket score every 30 seconds. Wasteful for chat.')
  } else if (m === 1) {
    n = 1; c(); s.fly('anything new?', 'a', 'p', 'v').say(1, 'Long polling: the app asks once, and the server does not answer yet.')
    s.tone('o', 'v').set('v', { sub: 'holding' }).say(2, 'The server keeps the request open and waits until something happens.')
    s.tone('g', 'v').set('v', { sub: '' }).fly('Hi!', 'g', 'v', 'p').say(3, 'A message arrives, so the server answers immediately.')
    n = 2; c(); s.tone(undefined, 'v').fly('and now?', 'a', 'p', 'v').say(3, 'The app asks again at once, and the waiting starts over.')
    s.say(4, 'Fewer empty trips than polling. Each waiting user holds one connection on the server.')
  } else {
    n = 1; c(); s.fly('upgrade', 'a', 'p', 'v').say(1, 'WebSocket: the app asks once to upgrade the connection.')
    s.link('p', 'v', { flow: true, tone: 'g' }).say(2, 'The wire now stays open, and both sides can speak at any time.')
    s.fly('Hi!', 'g', 'v', 'p').say(3, 'The server pushes a message the moment it has one.')
    s.fly('Hello', 'a', 'p', 'v').say(3, 'The app answers on the same wire. No new request.')
    s.tone('g', 'p', 'v').say(4, 'One request, many messages, both ways. Best for chat, live location and games. The server must remember every open connection.')
  }
})

export const basics: Omit<LearnQ, 'id'>[] = [
{ slug: 'what-happens-when-you-type-a-url', name: 'What happens when you type a URL?', level: 'Easy', ask1: 1, group: 'blocks', scene: url,
  ask: 'You type a web address and press Enter. Explain what happens until the page shows.',
  phrase: 'Find the address, shake hands, lock the door, then talk', picture: 'You want to call a shop. You look up the number, they pick up, you check it is really them, and only then you order.',
  steps: ['DNS turns the name into an IP address', 'TCP opens a connection in three messages', 'TLS makes it private', 'The HTTP request goes to the server and database', 'The reply comes back and the browser draws it'],
  trap: 'Do not jump straight to HTTP. Interviewers listen for DNS, TCP and TLS first, in this order.',
  say: 'The browser first finds the IP address, from its cache or from DNS. Then it opens a TCP connection with a three-way handshake, and for HTTPS it does a TLS handshake to check the certificate and agree on a key. It sends an HTTP GET. The request may pass a load balancer, the server runs code and reads the database, and it returns HTML. The browser parses the HTML, fetches CSS, JavaScript and images, and draws the page.',
  follow: [['Why does DNS mostly use UDP?', 'The question and answer are small, and UDP needs no handshake, so it is faster. DNS uses TCP when the answer is too big.'], ['What is the difference between HTTP and HTTPS?', 'HTTPS is HTTP inside TLS. The data is encrypted, cannot be changed on the way, and the server proves who it is.']],
  quiz: [['What does DNS do?', 'Turns a name into an IP address', 'Encrypts the page', 'Stores the HTML of the site', 'Shares load between servers'], ['Which one comes first?', 'TCP handshake', 'TLS handshake', 'HTTP GET', 'Drawing the page']] },
{ slug: 'vertical-vs-horizontal-scaling', name: 'Vertical and horizontal scaling', level: 'Easy', ask1: 1, group: 'blocks', scene: scaling, modes: ['Scale up (vertical)', 'Scale out (horizontal)'],
  ask: 'Your app gets ten times more users. What are the two ways to handle it, and which one do you choose?',
  phrase: 'A bigger bus, or more buses', picture: 'A crowded bus route. You can buy one giant bus, or run many normal ones. If the giant bus breaks down, everyone walks.',
  steps: ['Traffic grows', 'Add power, or add machines', 'Look at the limit', 'Think about what happens when one fails'],
  table: [['', 'Vertical', 'Horizontal'], ['How', 'Bigger machine', 'More machines'], ['Code change', 'None', 'Servers must be stateless'], ['Limit', 'Biggest machine you can buy', 'Almost none'], ['One machine fails', 'App is down', 'Others carry on'], ['Often used for', 'Databases, early days', 'App servers']],
  trap: 'Horizontal scaling breaks logins if sessions are stored inside one server. Say “stateless servers and a shared session store”.',
  say: 'Vertical scaling means a bigger machine. It is simple, but it has a limit and one failure stops everything. Horizontal scaling means more machines behind a load balancer. It scales further and survives failures, but servers must be stateless. I would start vertical while the app is small and move the app servers to horizontal early.',
  follow: [['Why is a database harder to scale out?', 'App servers hold no data, so any of them can answer. A database holds state, so more machines need replication or sharding.'], ['What is auto scaling?', 'The cloud adds servers when a number such as CPU use is high, and removes them when it is low.']],
  quiz: [['Which one has a single point of failure?', 'One bigger machine', 'Many machines behind a load balancer', 'Both, always', 'Neither'], ['What must be true for servers to scale out easily?', 'They are stateless', 'They all have different code', 'They store user sessions inside', 'They share one CPU']] },
{ slug: 'load-balancer', name: 'Load balancer', level: 'Easy', ask1: 1, group: 'blocks', scene: balancer, modes: ['Round robin', 'Least connections'],
  ask: 'What does a load balancer do, and how does it choose a server?',
  phrase: 'The person who tells you which counter is free', picture: 'At a bank, someone at the door sends you to a counter. A good one looks at how busy each counter is, not only whose turn it is.',
  steps: ['Pick a rule', 'Send each request to one server', 'Compare how busy the servers are', 'Health checks remove dead servers'],
  table: [['Rule', 'How it chooses', 'Good when'], ['Round robin', 'Each server in turn', 'Requests are about equally heavy'], ['Weighted round robin', 'Bigger servers get more turns', 'Machines differ in size'], ['Least connections', 'Fewest active requests', 'Some requests are slow'], ['IP or key hash', 'Same user, same server', 'You need sticky sessions or cache reuse']],
  trap: 'The load balancer itself can fail. Mention a second one on standby, or a managed one.',
  say: 'A load balancer sits in front of the servers and spreads requests. Round robin gives each server a turn, and least connections picks the least busy one, which is better when requests take different times. It also does health checks and stops sending traffic to dead servers. I would run at least two of them, so it is not a single point of failure.',
  follow: [['What is the difference between L4 and L7?', 'L4 looks only at IP and port, so it is very fast. L7 reads the HTTP request, so it can route /images and /api to different servers.'], ['What are sticky sessions?', 'The same user always goes to the same server. It works, but one server can get too busy, and its users lose their session if it dies.']],
  quiz: [['Requests take very different times. Which rule is better?', 'Least connections', 'Round robin', 'Random every time', 'Always the first server'], ['How does it know a server is dead?', 'Health checks fail', 'Users complain', 'DNS tells it', 'The database tells it']] },
{ slug: 'caching', name: 'Caching', level: 'Easy', ask1: 1, group: 'blocks', scene: caching,
  ask: 'How does a cache make an app faster, and what goes wrong with it?',
  phrase: 'Keep a copy close, and throw it away when it is old', picture: 'You keep salt on the table, not in the shop. But the table is small, so things you never use go back.',
  steps: ['Ask the cache first', 'On a miss, read the database and keep a copy', 'On a hit, return at once', 'When full, remove the least recently used', 'After a write, delete the old copy'],
  table: [['Pattern', 'How it works', 'Watch out'], ['Cache-aside', 'App fills the cache after a miss', 'First read is slow'], ['Write-through', 'Write to cache and database together', 'Writes are slower'], ['Write-back', 'Write to cache now, database later', 'Data can be lost in a crash']],
  trap: 'Cache invalidation is the hard part. Always say how old data leaves: delete on write, plus an expiry time (TTL) as a safety net.',
  say: 'I use cache-aside. The app checks Redis first. On a miss it reads the database and stores the result with an expiry time. On a write I update the database and delete the cache key. The cache is limited, so it uses LRU eviction. I cache data that is read often and changes rarely.',
  follow: [['What is a cache stampede?', 'A popular key expires and thousands of requests hit the database together. Let one request refresh it while the others wait, or add small random differences to the expiry times.'], ['Why delete the key and not update it?', 'Two writes at the same time can leave the older value in the cache. Deleting is simpler and the next read loads the correct value.']],
  quiz: [['The cache is full. What does LRU remove?', 'The item used longest ago', 'The newest item', 'The biggest item', 'A random item'], ['After a price changes in the database, what do you do?', 'Delete the cached copy', 'Nothing', 'Restart the cache', 'Add a second cache']] },
{ slug: 'cdn', name: 'CDN', level: 'Easy', ask1: 2, group: 'blocks', scene: cdn,
  ask: 'What is a CDN, and when do you use one?',
  phrase: 'A small shop in every city', picture: 'A brand does not send every biscuit packet from the factory to your home. It fills the shop near you.',
  steps: ['Put small servers in many cities', 'First request: the edge asks the main server', 'The edge keeps a copy', 'Next users nearby get it fast', 'Change the file name when the file changes'],
  trap: 'A CDN is for files that are the same for many people. Do not say you will put a private bank statement on it.',
  say: 'A CDN is a network of servers close to users. It caches static files such as images, videos, CSS and JavaScript. The first request goes to the main server, and later ones are answered from the nearest edge. It lowers delay and takes load off my servers. For updates I use versioned file names.',
  follow: [['Push or pull CDN?', 'With pull, the edge fetches a file when someone asks for it. With push, you upload it before. Pull is easier, push is good for big files such as a new movie.'], ['How does a user reach the nearest edge?', 'DNS returns the address of a close edge, or all edges share one address and the network picks the closest route. The second way is called anycast.']],
  quiz: [['What fits a CDN best?', 'Product images', 'Your bank balance', 'An OTP', 'The seat you are booking now'], ['The logo changed but users see the old one. Best fix?', 'Use a new file name', 'Buy more edges', 'Turn off HTTPS', 'Use a bigger database']] },
{ slug: 'sql-vs-nosql', name: 'SQL or NoSQL', level: 'Easy', ask1: 1, group: 'data', scene: sqlno, modes: ['SQL', 'NoSQL'],
  ask: 'When do you choose a SQL database, and when NoSQL?',
  phrase: 'A strict register, or a bag of cards', picture: 'A school register has fixed columns for everyone. A bag of visiting cards lets each card look different.',
  steps: ['How the data looks', 'What you can do with it', 'What you get and what you pay', 'When to choose it'],
  table: [['', 'SQL', 'NoSQL'], ['Shape', 'Tables, fixed columns', 'Documents, key-value, wide column, graph'], ['Joins', 'Yes', 'Usually no, keep data together'], ['Transactions', 'Strong (ACID)', 'Often limited, depends on the product'], ['Scaling out', 'Harder', 'Built in'], ['Examples', 'PostgreSQL, MySQL', 'MongoDB, Cassandra, DynamoDB, Redis']],
  trap: 'Do not say “NoSQL is faster”. Say what your data needs: joins and transactions, or simple access at huge scale.',
  say: 'I look at the data and the queries. If the data is connected and must be correct, like payments and bookings, I choose SQL for joins and ACID transactions. If I have huge traffic with simple lookups by key, or a shape that changes often, like chat messages or sessions, I choose NoSQL. Many systems use both.',
  follow: [['What does ACID mean?', 'Atomic: all or nothing. Consistent: rules stay true. Isolated: transactions do not disturb each other. Durable: saved data survives a crash.'], ['Can SQL scale?', 'Yes. Indexes, read replicas and a cache go a long way, and sharding comes after that.']],
  quiz: [['You build a wallet with money transfers. First choice?', 'SQL', 'A document store with no transactions', 'A CDN', 'A text file'], ['Why does NoSQL often keep data together in one document?', 'To avoid joins', 'To use more disk', 'Because it has no keys', 'To make writes atomic across tables']] },
{ slug: 'database-replication', name: 'Database replication', level: 'Medium', ask1: 2, group: 'data', scene: replication,
  ask: 'How do copies of a database help, and what is replication lag?',
  phrase: 'One writes, many read', picture: 'The teacher writes on the board and students copy it. You can ask any student, but a slow one may still have the old line.',
  steps: ['All writes go to the leader', 'The leader sends changes to followers', 'Reads can go to any copy, but may be old', 'If the leader dies, promote a follower'],
  table: [['', 'Synchronous', 'Asynchronous'], ['Leader waits for followers', 'Yes', 'No'], ['Write speed', 'Slower', 'Fast'], ['Can lose data if the leader dies', 'No, if a follower confirmed it', 'The last few writes, yes']],
  trap: 'Replication helps reads and safety. It does not help writes, because every copy still gets every write.',
  say: 'I keep one leader for writes and several followers for reads. Followers copy the changes, usually a little later, so a read can be old. That is replication lag. When a user must see their own update, I read from the leader. If the leader fails, a follower is promoted. This gives read scale and high availability.',
  follow: [['Is a replica a backup?', 'No. If someone deletes a table by mistake, the replica deletes it too. You still need backups.'], ['What is split brain?', 'Two machines both believe they are the leader and accept different writes. Systems avoid it by letting a majority vote for one leader.']],
  quiz: [['What does replication NOT improve?', 'Write capacity', 'Read capacity', 'Availability', 'Safety when one machine dies'], ['A user updates a photo and sees the old one. Why?', 'The read went to a follower that is behind', 'The disk is full', 'The leader is too fast', 'SQL does not support photos']] },
{ slug: 'database-sharding', name: 'Database sharding', level: 'Medium', ask1: 1, group: 'data', scene: sharding,
  ask: 'Your database is too big for one machine. How do you split it?',
  phrase: 'Cut the table, and let the key tell you where', picture: 'Exam halls by roll number. Your roll number tells you the room, so you do not search every room.',
  steps: ['Split the rows over machines', 'The shard key decides the machine', 'A query with the key asks one shard', 'A query without the key asks all shards', 'Avoid a hot shard'],
  table: [['Way to split', 'Good', 'Bad'], ['By range (A to H, I to P ...)', 'Range queries are easy', 'New data often lands on one shard'], ['By hash of the key', 'Even spread', 'Range queries ask every shard'], ['By directory (lookup table)', 'Very flexible', 'The lookup table must never fail']],
  trap: 'Sharding is the last step, not the first. Say indexes, cache and read replicas come before it, because sharding makes joins and transactions hard.',
  say: 'I split rows across machines with a shard key, for example user_id. A hash of the key picks the shard, so data spreads evenly. Queries that include the key go to one shard. Joins and transactions across shards are hard, so I choose a key that keeps related data together and avoids hot shards. I use consistent hashing so that adding a shard moves little data.',
  follow: [['What is the difference between partitioning and sharding?', 'Partitioning means splitting a table. If the parts are on different machines, we call it sharding.'], ['How do you handle a celebrity on one shard?', 'Cache their data, or split that one key into several parts and join them when reading.']],
  quiz: [['The shard key is user_id. Which query is slow?', 'Find all users in Pune', 'Find user 40', 'Update user 40', 'Delete user 40'], ['What should you try before sharding?', 'Indexes, cache and read replicas', 'More shards', 'Removing the primary key', 'A second frontend']] },
{ slug: 'consistent-hashing', name: 'Consistent hashing', level: 'Medium', ask1: 2, group: 'data', scene: ring, modes: ['hash % N', 'Hash ring'],
  ask: 'You add one cache server. How do you avoid moving almost every key?',
  phrase: 'Walk clockwise to the next server', picture: 'Friends sit around a round table and each eats the snacks on their left. A new friend takes snacks from only one neighbour.',
  steps: ['Give every server a place', 'Find the owner of each key', 'Add a server', 'Remove a server and keep the load even'],
  trap: 'A plain ring can be uneven. Always mention virtual nodes.',
  say: 'With hash modulo N, changing N moves most keys. Consistent hashing puts servers and keys on a ring. A key belongs to the first server clockwise. When a server joins or leaves, only the keys next to it move, about one part in N. Virtual nodes give each server many places on the ring, so the load is even. Cassandra and many caches use this idea.',
  follow: [['How do you find the next server quickly?', 'Keep the server positions sorted and use binary search. In C++ that is lower_bound on a map.'], ['How many keys move when you add a server to N servers?', 'About 1 / (N + 1) of the keys on average.']],
  quiz: [['A key belongs to which server on the ring?', 'The first one clockwise', 'The one with the lowest IP', 'A random one', 'The biggest one'], ['Why use virtual nodes?', 'To spread the load evenly', 'To save memory', 'To encrypt keys', 'To make hashing faster']] },
{ slug: 'cap-theorem', name: 'CAP theorem', level: 'Medium', ask1: 1, group: 'data', scene: cap, modes: ['Choose consistency (CP)', 'Choose availability (AP)'],
  ask: 'Explain the CAP theorem with an example.',
  phrase: 'When the wire is cut: correct, or open?', picture: 'Two shops share one stock book by phone. The phone line dies. Do you stop selling, or sell and fix the book later?',
  steps: ['A partition cuts the copies apart', 'A change arrives on one side', 'Choose: refuse, or answer with maybe old data', 'The wire is fixed and the copies agree again'],
  table: [['', 'CP', 'AP'], ['During a partition', 'Some requests fail', 'All requests get an answer'], ['Answer', 'Always the latest', 'May be old'], ['Good for', 'Payments, seats, stock', 'Likes, feeds, carts'], ['Often named', 'HBase, ZooKeeper', 'Cassandra, DynamoDB (default reads)']],
  trap: '“Pick any two” is misleading. Networks do break, so P is not optional. The real choice is C or A while the network is broken.',
  say: 'CAP says that when a network partition happens, a distributed system must choose between consistency and availability. Consistency means every read sees the latest write. Availability means every request gets an answer. For payments I choose consistency and return an error if needed. For likes or a feed I choose availability and accept eventual consistency.',
  follow: [['What is eventual consistency?', 'If no new writes arrive, all copies become equal after a short time. Until then a read may be old.'], ['Is CA possible?', 'Only if the network never breaks, so in practice only on a single machine.']],
  quiz: [['During a partition, what does a CP system do?', 'Refuses some requests', 'Always answers, maybe with old data', 'Deletes one copy', 'Turns off the network'], ['Which one fits AP?', 'Like counter', 'Bank transfer', 'Last seat in a cinema', 'Railway seat booking']] },
{ slug: 'message-queue', name: 'Message queue', level: 'Medium', ask1: 1, group: 'talk', scene: queue, modes: ['Without a queue', 'With a queue'],
  ask: 'Why do big systems put a queue between services?',
  phrase: 'Drop the note and walk away', picture: 'At a busy restaurant the waiter puts your order slip on the rail and serves the next table. The cooks take slips when they are free.',
  steps: ['The service calls everyone and waits', 'One failure breaks everything', 'Drop a message and answer at once', 'Workers take messages at their own speed', 'Failed messages are tried again'],
  trap: 'A message can arrive twice. Say that workers must be idempotent: doing the job twice gives the same result as doing it once.',
  say: 'A queue lets services work without waiting for each other. The order service saves the order, puts a message in the queue and answers the user. Workers process messages at their own speed, so traffic spikes only make the queue longer. If a worker fails, the message is delivered again. Because of that, workers must be idempotent. Messages that keep failing go to a dead letter queue.',
  follow: [['Kafka or RabbitMQ?', 'RabbitMQ hands out jobs and removes them when done. Kafka keeps a log that many consumers can read, and read again, at very high volume.'], ['How do you keep messages in order?', 'Send all messages with the same key, such as one order_id, to the same partition. Order is kept inside a partition.']],
  quiz: [['A worker crashes before it confirms a message. What happens?', 'The message is delivered again', 'The message is lost', 'The queue stops', 'The user must order again'], ['What does idempotent mean?', 'Doing it twice changes nothing more', 'It never fails', 'It is encrypted', 'It runs in order']] },
{ slug: 'monolith-vs-microservices', name: 'Monolith and microservices', level: 'Easy', ask1: 1, group: 'talk', scene: micro, modes: ['Monolith', 'Microservices'],
  ask: 'What is the difference, and when do you split a monolith?',
  phrase: 'One big kitchen, or many food stalls', picture: 'In one kitchen everyone shares the stove, and one fire closes it. In a food court each stall runs alone, but ordering from three stalls is more work.',
  steps: ['How the parts talk', 'What happens when one part fails', 'How you scale it', 'What gets harder'],
  table: [['', 'Monolith', 'Microservices'], ['Deploy', 'All together', 'Each service alone'], ['One bug', 'Can stop everything', 'Often stops one feature'], ['Scale', 'Copy the whole app', 'Copy only the busy part'], ['Data', 'One database, easy transactions', 'Many databases, hard transactions'], ['Best for', 'Small team, new product', 'Many teams, big product']],
  trap: 'Do not say microservices are always better. They bring network failures, harder debugging and data spread over many databases.',
  say: 'A monolith is one deployable app. It is simple and right for a small team. Microservices split the app by business area, each with its own data and its own release. They scale and fail separately, but they add network calls, distributed transactions and more operations work. I would start with a clean monolith and split a part when it needs its own scale or its own team.',
  follow: [['How do services talk?', 'With REST or gRPC when they need an answer now, and with a queue or events when they do not.'], ['What is a saga?', 'A long transaction made of small ones. If a later step fails, earlier steps are undone with opposite actions, such as a refund.']],
  quiz: [['A new startup has three developers. What do you suggest?', 'A monolith', '20 microservices', 'One service per table', 'No backend'], ['What is harder with microservices?', 'Transactions across features', 'Scaling one feature', 'Separate releases', 'Using different languages']] },
{ slug: 'polling-vs-websocket', name: 'Polling, long polling and WebSocket', level: 'Medium', ask1: 2, group: 'talk', scene: realtime, modes: ['Polling', 'Long polling', 'WebSocket'],
  ask: 'How does an app get new messages from a server in real time?',
  phrase: 'Keep asking, wait on the line, or stay connected', picture: '“Are we there yet?” every minute, or “tell me when we arrive”, or simply staying on the phone.',
  steps: ['How it starts', 'What happens while nothing is new', 'How a message arrives', 'When to use it'],
  table: [['', 'Polling', 'Long polling', 'WebSocket'], ['Delay', 'Up to one interval', 'Small', 'Very small'], ['Empty requests', 'Many', 'Few', 'None'], ['Direction', 'App asks', 'App asks', 'Both ways'], ['Use for', 'Slow updates', 'Simple notifications', 'Chat, live maps, games']],
  trap: 'WebSocket servers remember who is connected, so they are not stateless. Say how you find the server that holds a user, for example with Redis.',
  say: 'With polling the client asks at a fixed interval, which wastes requests. With long polling the server holds the request until it has data. A WebSocket upgrades one HTTP connection into a two-way channel that stays open, so both sides can send at once. For chat or live location I use WebSocket. For a score that changes every minute, polling is enough.',
  follow: [['What about server-sent events?', 'SSE is a one-way stream from server to browser over normal HTTP. Good for live scores and notifications when the client does not need to send.'], ['What if the connection drops?', 'The client connects again, waiting a little longer after each failure, and asks for everything after the last message it saw.']],
  quiz: [['Best choice for a chat app?', 'WebSocket', 'Polling every minute', 'Refreshing the page', 'A CDN'], ['What is wasted in simple polling?', 'Requests that return nothing', 'Disk space', 'Threads in the browser', 'DNS names']] },
]
