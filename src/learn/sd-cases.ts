import { Scene, type Shot, type Tone } from './scene.ts'
import type { LearnQ } from './types.ts'

const shots = (f: (s: Scene) => void): Shot[] => { const s = new Scene(); f(s); return s.shots }
const ABC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
export const base62 = (n: number) => { let o = ''; do { o = ABC[n % 62] + o; n = Math.floor(n / 62) } while (n); return o }

const shortener = () => shots(s => {
  const id = 125_000_000, code = base62(id)
  s.node('u', 'user', 50, 150, 'You').node('a', 'server', 175, 150, 'App server').node('c', 'cache', 330, 55, 'Cache').node('db', 'db', 330, 230, 'Database').link('u', 'a').link('a', 'c').link('a', 'db').fly('very long link', 'a', 'u', 'a').say(1, 'You send a very long link and ask for a short one.')
  s.node('id', 'gate', 175, 50, 'ID maker').link('id', 'a').fly('125000000', 'b', 'id', 'a').say(2, 'The app takes the next free number. Every number is used once, so two links can never clash.')
  s.box('m', 60, 250, 190, 30, `${id} → ${code}`, { tone: 'g', cap: 'base 62' }).say(2, `Write that number with 62 letters and digits. ${id} becomes ${code}. Seven places are enough for 3.5 trillion links.`)
  s.del('m').fly(`${code} → long`, 'o', 'a', 'db').box('row', 375, 215, 75, 26, code, 'g').say(3, 'Save the pair: short code and long link.')
  s.fly(`sho.rt/${code}`, 'g', 'a', 'u').say(3, 'You get the short link and share it with everyone.')
  s.node('v', 'phone', 50, 270, '', { z: .8 }).link('v', 'a').fly(`${code}?`, 'a', 'v', 'a', 'c').say(4, 'A friend clicks it. The app looks in the cache first.')
  s.tone('o', 'c').fly('not here', 'o', 'c', 'a').fly(`${code}?`, 'a', 'a', 'db').say(4, 'Not there yet, so it asks the database.')
  s.tone('g', 'c').box('row2', 375, 42, 75, 26, code, 'g').fly('long link', 'g', 'db', 'a', 'c').say(4, 'It finds the long link and keeps a copy in the cache. Popular links are read thousands of times.')
  s.fly('302 → long link', 'g', 'a', 'v').say(5, 'The app answers with a redirect, and the browser opens the long link. Use 302 if you want to count every click.')
})

const parking = () => shots(s => {
  const kinds = ['B', 'B', 'C', 'C', 'C', 'T'], free = [1, 1, 1, 1, 1, 1], need: Record<string, string> = { bike: 'B', car: 'C' }
  s.node('g', 'gate', 60, 215, 'Entry gate'); kinds.forEach((k, i) => s.box(`p${i}`, 130 + i * 54, 40, 48, 62, k, { cap: `${i + 1}` })); s.box('bd', 130, 130, 210, 28, 'free: 2 bike, 3 car, 1 truck', { fs: 14 }).say(1, 'Six spots in three sizes: B for bikes, C for cars, T for trucks. The board shows what is free.')
  const board = () => { const n = (k: string) => kinds.filter((x, i) => x === k && free[i]).length; s.set('bd', { t: `free: ${n('B')} bike, ${n('C')} car, ${n('T')} truck` }) }
  const come = (id: string, icon: 'car' | 'bike') => {
    s.node(id, icon, 170, 215, '', { z: .9 }).say(2, `A ${icon} comes to the gate. The system looks for the nearest free ${need[icon]} spot.`)
    const i = kinds.findIndex((k, j) => k === need[icon] && free[j]); free[i] = 0; board(); s.set(id, { x: 154 + i * 54, y: 78, z: .75 }).set(`p${i}`, { tone: 'g', t: '' }).say(2, `Spot ${i + 1} is free and the right size. Mark it as taken.`); return i
  }
  const c1 = come('c1', 'car'); s.box('t', 230, 200, 190, 52, `ticket 501, spot ${c1 + 1}, 10:00`, { tone: 'a', fs: 13 }).say(3, 'Make a ticket with the vehicle, the spot and the time.')
  s.del('t'); come('b1', 'bike')
  s.node('g2', 'gate', 60, 60, 'Gate 2').node('c2', 'car', 170, 215, '', { z: .9 }).node('c3', 'car', 60, 135, '', { z: .8 }).tone('r', 'p3').link('g', 'p3', { tone: 'r', dash: true }).link('g2', 'p3', { tone: 'r', dash: true }).say(4, 'Two cars arrive at two gates in the same second. Both gates see spot 4 as free.')
  free[3] = 0; free[4] = 0; board(); s.del('g>p3', 'g2>p3').set('c2', { x: 154 + 3 * 54, y: 78, z: .75 }).set('c3', { x: 154 + 4 * 54, y: 78, z: .75 }).set('p3', { t: '', tone: 'g' }).set('p4', { t: '', tone: 'g' }).say(4, 'So taking a spot needs a lock. One gate wins spot 4, the other looks again and gets spot 5.')
  s.set('c1', { x: 330, y: 215, z: .9 }).set('p2', { t: 'C', tone: undefined }); free[2] = 1; board(); s.box('t', 215, 262, 230, 30, '10:00 to 12:30 = 3 hours × ₹40 = ₹120', { tone: 'o', fs: 12 }).say(5, 'The first car leaves. Round the time up, multiply by the price, take the money, and free the spot.')
})

const limiter = (m: number) => shots(s => {
  s.node('u', 'user', 50, 130, 'One user').node('api', 'server', 400, 130, 'API')
  if (!m) {
    const cap = 4; let tok = cap
    s.node('b', 'bucket', 225, 130, 'Bucket', { z: 1.3 }).link('u', 'b').link('b', 'api')
    const draw = () => { [0, 1, 2, 3].forEach(i => s.box(`t${i}`, 165 + i * 32, 225, 28, 28, i < tok ? '●' : '', i < tok ? 'g' : { dash: true })); s.text('n', 225, 278, `${tok} of ${cap} tokens`, tok ? 'g' : 'r') }
    draw(); s.say(1, 'Each user has a bucket with room for 4 tokens. One new token drops in every second.')
    for (let i = 1; i <= 6; i++) {
      if (tok) { tok--; draw(); s.fly(`R${i}`, 'a', 'u', 'b', 'api').say(2, `Request ${i} takes one token and passes.${tok ? '' : ' The bucket is empty now.'}`) }
      else { s.tone('r', 'b').fly('429', 'r', 'b', 'u').say(3, `Request ${i} finds no token. The answer is 429, Too Many Requests, and the API never sees it.`); s.tone(undefined, 'b') }
      if (i === 5) { tok += 2; draw(); s.say(4, 'Two seconds pass, so two new tokens drop in.') }
    }
    s.set('b', { tone: 'g' }).say(4, 'A short burst of 4 is fine, but over time the user gets one request per second. That is why this method is popular.')
  } else {
    let n = 0
    s.node('b', 'gate', 225, 130, 'Counter', { z: 1.2 }).link('u', 'b').link('b', 'api').box('w1', 40, 225, 185, 30, 'minute 10:00', { cap: 'limit 4 per minute' }).box('w2', 235, 225, 185, 30, 'minute 10:01'); const c = () => s.set('b', { sub: `count ${n}` }); c()
    s.say(1, 'Fixed window: count the requests in each clock minute. The limit is 4.')
    s.box('h', 190, 262, 33, 24, '4', 'a').tone('a', 'w1'); n = 4; c(); s.fly('R', 'a', 'u', 'b', 'api').fly('R', 'a', 'u', 'b', 'api').fly('R', 'a', 'u', 'b', 'api').fly('R', 'a', 'u', 'b', 'api').say(2, '4 requests come at 10:00:59. The count is 4, so all of them pass.')
    s.tone('r', 'b').fly('R', 'r', 'u', 'b').say(3, 'A fifth one in the same minute is stopped with 429.')
    n = 0; c(); s.tone(undefined, 'b', 'w1').tone('a', 'w2').say(4, 'One second later a new minute starts, and the counter goes back to 0.')
    n = 4; c(); s.box('h2', 237, 262, 33, 24, '4', 'a').fly('R', 'a', 'u', 'b', 'api').fly('R', 'a', 'u', 'b', 'api').fly('R', 'a', 'u', 'b', 'api').fly('R', 'a', 'u', 'b', 'api').tone('o', 'api').say(4, '4 more pass at 10:01:00. That is 8 requests in 2 seconds, although the limit is 4 per minute.')
    s.tone('r', 'api').say(4, 'Very simple and cheap, but the edge between two windows leaks. A sliding window or a token bucket fixes it.')
  }
})

const booking = () => shots(s => {
  const seat = (i: number) => `s${i}`
  for (let i = 0; i < 10; i++) s.box(seat(i), 135 + (i % 5) * 40, 45 + Math.floor(i / 5) * 40, 34, 32, `${'AB'[Math.floor(i / 5)]}${i % 5 + 1}`, [1, 5, 6].includes(i) ? 'x' : {})
  s.text('scr', 232, 25, 'screen this way', 'x').node('a', 'user', 55, 85, 'Asha').node('r', 'user', 405, 85, 'Ravi', { dock: 'b' }).node('sv', 'server', 160, 210, 'Booking service').node('l', 'lock', 300, 210, 'Seat locks').link('sv', 'l').link('a', 'sv').link('r', 'sv').say(1, 'Both open the same show. Grey seats are sold. Both like seat A3.')
  s.fly('A3', 'a', 'a', 'sv').fly('A3', 'b', 'r', 'sv').tone('o', 's2').say(2, 'They tap A3 in the same second. Only one of them may get it.')
  s.tone('a', 's2', 'l').set('l', { sub: 'A3: Asha, 5:00' }).fly('lock A3', 'a', 'sv', 'l').say(2, 'The service puts a lock on A3: “set only if it is not there”. Asha was first by a few milliseconds.')
  s.tone('o', 'r').fly('taken, pick another', 'r', 'sv', 'r').say(3, 'Ravi’s lock fails, because one is already there. He is told at once, before he pays.')
  s.tone(undefined, 'r').node('p', 'bank', 55, 235, 'Payment').link('a', 'p').set('l', { sub: 'A3: Asha, 3:20' }).fly('₹300', 'a', 'a', 'p').say(4, 'Asha has five minutes to pay. The seat stays hers during that time.')
  s.fly('paid', 'g', 'p', 'sv').link('p', 'sv').tone('g', 's2', 'a').set('l', { sub: 'done', tone: 'g' }).say(4, 'Payment is confirmed. In one database transaction the seat becomes “booked” and the ticket is made.')
  s.tone('b', 's3').tone(undefined, 'a').set('l', { sub: 'A4: Ravi, 0:01', tone: 'o' }).say(5, 'Meanwhile Ravi locked A4, but he closed the app and never paid.')
  s.tone(undefined, 's3', 'l').set('l', { sub: 'A4 is free' }).say(5, 'The lock has an expiry time, so it disappears by itself, and A4 is free for the next person.')
})

const chat = () => shots(s => {
  s.node('a', 'phone', 45, 90, 'Asha').node('s1', 'server', 175, 90, 'Chat server 1').node('s2', 'server', 310, 90, 'Chat server 2').node('b', 'phone', 412, 90, 'Ravi').node('m', 'db', 175, 230, 'Messages').node('w', 'book', 310, 230, 'Who is where').link('a', 's1', { flow: true }).link('b', 's2', { flow: true }).link('s1', 'm').link('s1', 'w').link('s1', 's2').say(1, 'Each phone keeps one open WebSocket to some chat server. Asha is on server 1, Ravi on server 2.')
  s.fly('Hi', 'a', 'a', 's1').say(2, 'Asha sends “Hi”. The message has an ID made by her phone, so a repeat can be noticed.')
  s.fly('Hi', 'a', 's1', 'm').say(2, 'The server saves the message first. Now it cannot get lost.')
  s.set('a', { sub: '✓ sent' }).fly('✓', 'g', 's1', 'a').say(3, 'One tick: the server has it.')
  s.fly('Ravi?', 'b', 's1', 'w').say(3, 'Where is Ravi? A fast store such as Redis knows which server holds each user.')
  s.fly('Hi', 'a', 's1', 's2', 'b').say(3, 'The message goes to server 2, and down the open wire to Ravi.')
  s.set('a', { sub: '✓✓ delivered' }).fly('✓✓', 'g', 'b', 's2', 's1', 'a').say(3, 'Ravi’s phone confirms it. Two ticks: delivered. When he opens the chat, they turn blue.')
  s.tone('x', 'b').set('b', { sub: 'offline' }).link('b', 's2', { tone: 'x', dash: true }).fly('Lunch?', 'a', 'a', 's1', 'm').set('m', { sub: '1 waiting' }).say(4, 'Now Ravi has no network. The new message waits in the database.')
  s.node('n', 'bell', 412, 230, 'Push service').link('s2', 'n').link('n', 'b').fly('new message', 'o', 's1', 's2', 'n').say(4, 'A push notification tries to wake his phone.')
  s.tone('g', 'b').set('b', { sub: 'online' }).link('b', 's2', { flow: true }).set('m', { sub: '' }).fly('Lunch?', 'g', 'm', 's1', 's2', 'b').say(5, 'He comes back online, and asks for everything after the last message he has. Nothing is lost, and the order is right.')
})

const upi = (m: number) => shots(s => {
  s.node('p', 'phone', 50, 85, 'Your UPI app').node('n', 'lb', 230, 85, 'NPCI', { sub: 'the switch' }).node('q', 'shop', 410, 85, 'Shop').node('y', 'bank', 130, 230, 'Your bank', { sub: '₹1000' }).node('t', 'bank', 330, 230, 'Shop’s bank', { sub: '₹0' }).link('p', 'n').link('n', 'y').link('n', 't').link('t', 'q')
  s.say(1, 'Four parties: your app, your bank, the shop’s bank, and NPCI in the middle, which connects all banks.')
  s.fly('₹200 to shop@bank', 'a', 'p', 'n').say(1, 'You scan the code and enter your PIN. The PIN is encrypted, and only your bank can check it. The payment gets an ID, T77.')
  s.fly('debit 200', 'o', 'n', 'y').set('y', { sub: '₹800', tone: 'o' }).say(2, 'NPCI asks your bank to take out ₹200. The bank checks the PIN and the balance first.')
  if (!m) {
    s.tone(undefined, 'y').fly('done', 'g', 'y', 'n').say(2, 'Your bank confirms the debit.')
    s.fly('credit 200', 'g', 'n', 't').set('t', { sub: '₹200', tone: 'g' }).say(3, 'Only now NPCI asks the shop’s bank to add ₹200. First debit, then credit.')
    s.fly('done', 'g', 't', 'n', 'p').tone('g', 'p').say(4, 'Both sides are done. Your app shows success.')
    s.fly('₹200 received', 'g', 't', 'q').tone('g', 'q').say(4, 'The shop’s speaker says it out loud. The whole trip took a few seconds.')
    s.box('led', 95, 6, 270, 24, 'T77   −200 you   +200 shop   sum 0', { tone: 'b', fs: 13 }).say(5, 'Every movement is written in a ledger as two lines that add up to zero. Lines are never edited, only added.')
  } else {
    s.link('n', 'y', { tone: 'r', dash: true }).tone('o', 'n').say(3, 'The money left your account, but the network drops before the answer arrives. Nobody knows if it worked.')
    s.tone('o', 'p').set('p', { sub: 'pending' }).fly('pending', 'o', 'n', 'p').say(3, 'The app must not say “failed”, because that may be false. It says “pending”.')
    s.link('n', 'y').fly('T77 again', 'b', 'n', 'y').say(4, 'NPCI asks again with the same ID, T77. The bank has already done T77, so it does not take the money twice.')
    s.fly('T77 was done', 'g', 'y', 'n').tone(undefined, 'y', 'n').say(4, 'It just repeats the old answer. This is idempotency, the most important word in any payment design.')
    s.tone('r', 't').set('t', { sub: 'down' }).fly('credit 200', 'r', 'n', 't').say(5, 'What if the shop’s bank is down? Then the credit fails after the debit was done.')
    s.fly('refund T77', 'g', 'n', 'y').set('y', { sub: '₹1000', tone: 'g' }).set('p', { sub: 'refunded', tone: undefined }).say(5, 'The debit is reversed and you get ₹200 back. A daily check, called reconciliation, compares all records and finds anything that was missed.')
  }
})

const cab = () => shots(s => {
  const X0 = 20, Y0 = 30, Z = 50, cars: [string, number, number, Tone?][] = [['d1', 20, 45], ['d2', 168, 82], ['d3', 72, 168], ['d4', 225, 235], ['d5', 100, 47]], rider: [number, number] = [132, 122]
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) s.box(`g${r}${c}`, X0 + c * Z, Y0 + r * Z, Z, Z, '', { clear: true })
  const cell = (x: number, y: number) => [Math.floor((y - Y0) / Z), Math.floor((x - X0) / Z)]
  cars.forEach(([id, x, y]) => s.node(id, 'car', x + 14, y, '', { z: .62, dock: id === 'd3' ? 'l' : 'r' })); s.node('loc', 'cache', 385, 60, 'Live locations', { dock: 'b' }).say(1, 'The city is cut into small squares. Each square has an ID, for example a geohash.')
  ;['d2', 'd3', 'd4'].forEach(d => s.fly('here', 'b', d, 'loc')); s.say(1, 'Every driver sends a location every few seconds. It is stored in memory: square ID, then the drivers in it.')
  s.node('u', 'pin', ...rider, '', { z: .8, tone: 'o' }).node('sv', 'server', 385, 235, 'Matching').link('sv', 'loc').fly('ride please', 'a', 'u', 'sv').say(2, 'You ask for a ride. The matching service finds your square.')
  const [R, C] = cell(...rider), near = cars.map(([id, x, y]) => ({ id, d: Math.hypot(x + 14 - rider[0], y - rider[1]), c: cell(x + 14, y) })).filter(k => Math.abs(k.c[0] - R) < 2 && Math.abs(k.c[1] - C) < 2).sort((a, b) => a.d - b.d)
  for (let r = -1; r < 2; r++) for (let c = -1; c < 2; c++) s.tone(r || c ? 'b' : 'a', `g${R + r}${C + c}`)
  s.tone('g', ...near.map(k => k.id)).say(2, `It looks only in your square and the 8 around it. ${near.length} drivers are there. Nobody else in the city is checked.`)
  s.link(near[0].id, 'u', { dash: true }).fly('take it?', 'o', 'sv', near[0].id).say(3, 'Sort them by travel time. The nearest one gets the offer and has a few seconds to answer.')
  s.del(`${near[0].id}>u`).tone('x', near[0].id).fly('no', 'r', near[0].id, 'sv').say(3, 'The driver says no, or does not answer. The offer moves on.')
  s.link(near[1].id, 'u', { dash: true }).fly('take it?', 'o', 'sv', near[1].id).fly('yes', 'g', near[1].id, 'sv').say(4, 'The second driver accepts, and is locked for this trip, so no other rider can get this car.')
  s.del(`${near[1].id}>u`).set(near[1].id, { x: rider[0] + 42, y: rider[1] + 6 }).tone('g', 'u').text('sur', 385, 295, 'price goes up', { tone: 'o', fs: 14 }).say(5, 'The car comes to you, and you watch it live over a WebSocket. If a square has many riders and few cars, the price goes up.')
})

const food = () => shots(s => {
  const st = ['Placed', 'Accepted', 'Cooking', 'Picked up', 'Delivered']; st.forEach((t, i) => s.box(`st${i}`, 12 + i * 88, 15, 84, 28, t, { fs: 13 }))
  const at = (i: number) => { st.forEach((_, k) => s.tone(k < i ? 'g' : k === i ? 'a' : undefined, `st${k}`)) }
  s.node('u', 'phone', 50, 120, 'You').node('o', 'server', 180, 120, 'Order service').box('e', 145, 220, 170, 34, 'event log', 'x').node('r', 'shop', 400, 120, 'Restaurant').node('d', 'bike', 400, 240, 'Rider').node('t', 'bell', 50, 240, 'Notifier').link('u', 'o').link('o', 'e').link('e', 'r').link('e', 'd').link('e', 't').link('t', 'u')
  at(0); s.fly('biryani', 'a', 'u', 'o').say(1, 'You order. The order service checks the menu and the payment, and saves the order as “Placed”.')
  s.fly('order placed', 'o', 'o', 'e').say(2, 'It writes one event: “order placed”. It does not call everyone itself.')
  s.fly('order placed', 'o', 'e', 'r').fly('order placed', 'o', 'e', 't').say(2, 'Services that care read the event. The restaurant’s tablet rings, and you get a notification.')
  at(1); s.tone('g', 'r').fly('accept', 'g', 'r', 'o').say(3, 'The restaurant accepts. An order may only move to the next state, never jump or go back.')
  at(2); s.tone(undefined, 'r').fly('find a rider', 'b', 'e', 'd').say(3, 'While the food is cooking, the system looks for a rider. It counts cooking time and distance, so the rider does not wait long.')
  at(3); s.set('d', { x: 330, y: 170 }).tone('o', 'd').link('e', 'd').say(4, 'The rider picks up the food.')
  s.del('e>d').set('d', { x: 112, y: 180 }).fly('live location', 'b', 'd', 'u').say(4, 'The rider’s phone sends a location every few seconds, and your map moves. These updates live in memory, not in the main database.')
  at(5); s.set('d', { x: 112, y: 180, tone: 'g' }).tone('g', 'u').say(5, 'Delivered. If the restaurant had said no, the order would go to “Cancelled” and a refund event would start.')
})

const feed = (m: number) => shots(s => {
  const f = ['Ravi', 'Meena', 'John']
  s.node('a', 'user', 60, 150, 'Asha', { sub: '3 followers' }).node('p', 'db', 185, 150, 'Posts').link('a', 'p'); f.forEach((n, i) => s.node(n, 'phone', 410, 55 + i * 95, n, { z: .8 }))
  if (m < 2) f.forEach((n, i) => s.box(`f${i}`, 285, 42 + i * 95, 75, 26, m ? '' : 'old posts', { cap: `${n}’s feed`, fs: 12, dash: !!m }))
  if (!m) {
    s.fly('photo', 'a', 'a', 'p').say(1, 'Push: Asha posts a photo. It is saved once.')
    f.forEach((_, i) => { s.fly('photo', 'g', 'p', `f${i}`).set(`f${i}`, { t: 'photo', tone: 'g' }) }); s.say(2, 'Right away its ID is copied into the ready-made feed of every follower.')
    s.fly('photo', 'g', 'f0', 'Ravi').tone('g', 'Ravi').say(3, 'Ravi opens the app. His feed is ready, so reading is very fast.')
    s.set('a', { t: 'A film star', sub: '5 crore followers', tone: 'o' }).tone('r', 'p').say(4, 'Now a film star posts. One post means 5 crore copies. That takes long and costs a lot.')
  } else if (m === 1) {
    s.fly('photo', 'a', 'a', 'p').say(1, 'Pull: Asha posts a photo. It is saved once, and nothing else happens. Posting is cheap.')
    s.link('Ravi', 'p', { dash: true }).fly('my feed?', 'a', 'Ravi', 'p').say(3, 'Ravi opens the app. Only now the system asks for the newest posts of everyone he follows.')
    s.tone('o', 'p').fly('300 lists', 'o', 'p', 'f0').set('f0', { t: 'sorting', tone: 'o' }).say(3, 'He follows 300 people, so it must read 300 lists and sort them, while he waits.')
    s.tone(undefined, 'p').set('f0', { t: 'photo', tone: 'g' }).fly('photo', 'g', 'f0', 'Ravi').say(4, 'It works for a film star, because nothing is copied. But every open of the app is slow and heavy.')
  } else {
    s.node('st', 'user', 50, 260, 'Film star').node('c', 'cache', 185, 260, 'Star posts').link('st', 'c').box('f0', 280, 42, 85, 28, 'Asha', { cap: 'Ravi’s feed', tone: 'g' }).fly('photo', 'g', 'a', 'p', 'f0').say(2, 'Hybrid: normal people are pushed. Asha’s photo is copied into Ravi’s feed.')
    s.fly('trailer', 'o', 'st', 'c').say(2, 'The film star’s post is not copied. It is kept in a cache.')
    s.box('f1', 280, 72, 85, 28, 'Film star', 'o').fly('trailer', 'o', 'c', 'f1').fly('feed', 'g', 'f0', 'Ravi').tone('g', 'Ravi').say(3, 'Ravi opens the app. The system takes his ready feed and mixes in the few stars he follows.')
    s.say(4, 'Fast to read and cheap to post. This mix is the answer interviewers want to hear.')
  }
})

const notify = () => shots(s => {
  s.node('o', 'server', 45, 65, 'Orders').node('k', 'server', 45, 180, 'Offers').node('n', 'bell', 165, 120, 'Notification service').link('o', 'n').link('k', 'n'); ['Push', 'SMS', 'Email'].forEach((t, i) => s.box(`q${i}`, 260, 37 + i * 85, 80, 30, '', { cap: `${t} queue` }).node(`w${i}`, 'worker', 410, 55 + i * 85, '', { z: .8, dock: 'b' }).link('n', `q${i}`).link(`q${i}`, `w${i}`))
  s.say(1, 'Many teams want to tell users something. They all call one notification service.')
  s.fly('OTP', 'o', 'o', 'n').say(1, 'The order team asks for an OTP message, with an ID.')
  s.node('p', 'book', 165, 245, 'User choices').link('n', 'p').fly('allowed?', 'b', 'n', 'p').say(2, 'The service checks the user’s choices: which channels, which language, and quiet hours at night.')
  s.fly('OTP', 'o', 'n', 'q1').set('q1', { t: 'OTP', tone: 'o' }).say(3, 'It fills a template and puts the message into the SMS queue. Every channel has its own queue, so slow email cannot block an OTP.')
  s.fly('sale', 'a', 'k', 'n', 'q0').fly('sale', 'a', 'k', 'n', 'q2').set('q0', { t: 'sale ×9k', tone: 'a' }).set('q2', { t: 'sale ×9k', tone: 'a' }).say(3, 'A big sale message goes to thousands. OTPs have higher priority, so they do not stand behind it.')
  s.fly('OTP', 'r', 'q1', 'w1').tone('r', 'w1').say(4, 'The SMS company does not answer. The worker waits 1 second, then 2, then 4, and tries again.')
  s.tone('g', 'w1').set('q1', { t: '', tone: undefined }).fly('OTP', 'g', 'q1', 'w1').say(4, 'If it stays down, the worker uses a second SMS company. The OTP arrives.')
  s.tone(undefined, 'w1').tone('g', 'w0', 'w2').set('q0', { t: '', tone: undefined }).set('q2', { t: '', tone: undefined }).fly('sale', 'g', 'q0', 'w0').fly('sale', 'g', 'q2', 'w2').say(5, 'The ID stops doubles: if a message with the same ID was already sent, skip it. Save the status of each one, so support can check it.')
})

export const cases: Omit<LearnQ, 'id'>[] = [
{ slug: 'design-url-shortener', name: 'Design a URL shortener (Bitly)', level: 'Easy', ask1: 1, group: 'cases', scene: shortener,
  ask: 'Design a service that turns a long link into a short one and sends people to the long link when they click.',
  phrase: 'Take a number, write it in base 62, remember the pair', picture: 'A cloakroom. You give a big coat, you get a small token, and the token brings back the right coat.',
  steps: ['Get the long link', 'Make a unique short code', 'Save the pair', 'On a click, look up the code', 'Redirect to the long link'],
  plan: { needs: ['Make a short link', 'Redirect fast', 'Optional: own alias, expiry date, click count'], numbers: [['New links', '10 lakh per day, about 12 per second'], ['Clicks', '100 times more, about 1,200 per second'], ['Storage', '10 lakh × 500 bytes = 500 MB per day, about 180 GB per year']],
    api: ['POST /links { url } → { code }', 'GET /{code} → 302 to the long link'], data: ['links: code (primary key), long_url, user_id, created_at, expires_at'],
    choices: [['Counter + base 62, not a hash', 'A cut hash can clash, so you must check and retry. A counter never clashes.'], ['302, not 301', '301 is remembered by the browser, so you cannot count later clicks. 301 is a little faster.'], ['Key-value store or SQL with an index', 'We only look up by code, so both work. A cache in front takes most reads.']] },
  trap: 'One counter on one machine is a single point of failure. Give each server its own range of numbers, for example 1 to 1000, 1001 to 2000.',
  say: 'There are many more reads than writes. To create a link I take a unique number from an ID generator, turn it into base 62 and store code and long URL. Seven characters give 3.5 trillion codes. For a click I check the cache, then the database, and return a 302 redirect. Each app server takes a range of IDs, so there is no central bottleneck. The database can be sharded by code.',
  follow: [['How do you stop people from guessing links?', 'A plain counter gives codes in order. Shuffle the number first, or use random codes and check that they are free.'], ['How do you count clicks without slowing the redirect?', 'Send a click event to a queue and count it later.']],
  quiz: [['Why 7 characters in base 62?', '62⁷ is about 3.5 trillion codes', 'Browsers allow only 7', 'It is a TCP rule', 'Base 62 has 7 letters'], ['Reads are 100 times the writes. What helps most?', 'A cache', 'A bigger ID generator', 'More POST servers', 'Longer codes']] },
{ slug: 'design-parking-lot', name: 'Design a parking lot', level: 'Easy', ask1: 1, group: 'cases', scene: parking,
  ask: 'Design the classes and the logic for a parking lot with different vehicle sizes, tickets and payment. This is a low level design question.',
  phrase: 'Right size, nearest spot, one ticket', picture: 'The guard at a mall: he looks at your vehicle, points to a free spot, and gives you a slip.',
  steps: ['Know the spots and their sizes', 'Give the nearest free spot that fits', 'Make a ticket', 'Two gates must not give the same spot', 'Take the fee and free the spot'],
  plan: { needs: ['Bikes, cars and trucks', 'Several floors and gates', 'Ticket at entry, payment at exit', 'Show free spots'], numbers: [['Spots', 'for example 5 floors × 200 = 1,000'], ['Load', 'a few cars per minute, so one server is enough']],
    api: ['park(vehicle) → Ticket', 'leave(ticket) → fee', 'freeSpots(type) → count'], data: ['Spot: id, floor, size, taken', 'Ticket: id, vehicle, spot, entry time'],
    choices: [['Strategy pattern for price and spot choice', 'Weekend prices or “nearest to the lift” become new classes, and old code stays as it is.'], ['A free list per size', 'Finding a spot takes O(1) or O(log n), not a walk through all spots.'], ['Lock per spot or per size', 'One big lock is simple but makes all gates wait.']] },
  code: ['Class skeleton', 'enum class Size { Bike, Car, Truck };\n\nstruct Vehicle { string number; Size size; };\nstruct Spot    { int id, floor; Size size; bool taken = false; };\nstruct Ticket  { int id; Vehicle vehicle; Spot* spot; time_t in; };\n\nstruct PriceRule {                       // Strategy: easy to swap\n    virtual int fee(const Ticket& t, time_t out) = 0;\n    virtual ~PriceRule() = default;\n};\n\nclass ParkingLot {\n    map<Size, set<pair<int, Spot*>>> freeSpots;  // nearest first\n    PriceRule& rule;\n    mutex m;\n    int nextId = 1;\npublic:\n    explicit ParkingLot(PriceRule& r) : rule(r) {}\n    void add(Spot* s) { freeSpots[s->size].insert({s->id, s}); }\n\n    optional<Ticket> park(const Vehicle& v) {\n        lock_guard<mutex> lock(m);       // one gate at a time\n        auto& spots = freeSpots[v.size];\n        if (spots.empty()) return nullopt;   // full\n        Spot* s = spots.begin()->second;\n        spots.erase(spots.begin());\n        s->taken = true;\n        return Ticket{nextId++, v, s, time(nullptr)};\n    }\n    int leave(const Ticket& t) {\n        lock_guard<mutex> lock(m);\n        t.spot->taken = false;\n        freeSpots[t.spot->size].insert({t.spot->id, t.spot});\n        return rule.fee(t, time(nullptr));\n    }\n};'],
  trap: 'Do not start with servers and load balancers. This is a class design question. Talk about objects, relations and patterns.',
  say: 'The main classes are ParkingLot, Spot, Vehicle, Ticket and a price rule. At entry I take the nearest free spot of the right size from a sorted set, mark it as taken and create a ticket. At exit I calculate the fee from the entry time and put the spot back. Price is a strategy, so rules can change. The step that takes a spot is inside a lock, so two gates cannot give away the same spot.',
  follow: [['Can a bike use a car spot?', 'You can allow it when bike spots are full: look in the next bigger size. Ask the interviewer first.'], ['How do you add electric cars?', 'Add a charging feature to the spot and to the vehicle, and a rule that matches them. The rest stays the same.']],
  quiz: [['Which pattern fits changing prices?', 'Strategy', 'Singleton', 'Adapter', 'Iterator'], ['Two gates take the same spot at once. What do you need?', 'A lock around taking a spot', 'A bigger screen', 'A CDN', 'Two databases']] },
{ slug: 'design-rate-limiter', name: 'Design a rate limiter', level: 'Medium', ask1: 1, group: 'cases', scene: limiter, modes: ['Token bucket', 'Fixed window'],
  ask: 'Stop one user from sending too many requests to your API.',
  phrase: 'No token, no entry', picture: 'A swing in the park with ride coins. You get one new coin each minute and can save a few, but no coin means no ride.',
  steps: ['Set the limit', 'Let a request pass and count it', 'Over the limit: answer 429', 'Time passes and the user may send again'],
  table: [['Method', 'Good', 'Bad'], ['Token bucket', 'Allows short bursts, little memory', 'Two numbers to choose'], ['Fixed window', 'Very simple', 'Double traffic at the edge of two windows'], ['Sliding window log', 'Exact', 'Keeps every timestamp'], ['Leaky bucket', 'Smooth output', 'Bursts wait or are dropped']],
  plan: { needs: ['Limit by user, IP or API key', 'Answer 429 with Retry-After', 'Add very little delay', 'Work across many servers'], numbers: [['Users', '10 lakh active'], ['Memory', 'about 50 bytes each = 50 MB, fits in one Redis']],
    api: ['allow(key) → yes or no', 'Header: Retry-After: 3'], data: ['Redis key user:42 → tokens, last_refill'],
    choices: [['At the API gateway', 'Bad traffic is stopped before it reaches your services.'], ['Shared counter in Redis', 'Counters inside each server would let a user get the limit once per server.'], ['If Redis is down, let requests pass', 'Usually a short time without limits is better than a dead API. For login or OTP, choose the opposite.']] },
  trap: 'Read the counter, then write it back, is a race. Two requests can both see the last token. Use an atomic step, such as a Lua script or INCR in Redis.',
  say: 'I put the limiter at the API gateway and keep counters in Redis, so all servers share them. I use a token bucket: each user has a bucket that refills at a fixed rate, and each request takes one token. With no token I return 429 with Retry-After. Refill and take happen in one atomic Lua script. It allows short bursts but keeps the average rate.',
  follow: [['How do you refill without a timer for every user?', 'Store the time of the last refill. When a request comes, add (now minus last) × rate tokens, up to the maximum.'], ['Which status code do you return?', '429 Too Many Requests, with a Retry-After header.']],
  quiz: [['Which HTTP status means “too many requests”?', '429', '404', '301', '500'], ['What is the weak point of a fixed window?', 'A double burst at the window edge', 'It needs too much memory', 'It blocks everyone', 'It cannot count']] },
{ slug: 'design-bookmyshow', name: 'Design BookMyShow (seat booking)', level: 'Medium', ask1: 1, group: 'cases', scene: booking,
  ask: 'Design a movie ticket system. Two people must never get the same seat.',
  phrase: 'Lock the seat, start the clock, then pay', picture: 'You put your bag on a bus seat while you buy the ticket. If you do not come back, someone moves the bag.',
  steps: ['Show the seats', 'Lock the seat for one user', 'Tell the other user at once', 'Pay, then book', 'If time runs out, free the seat'],
  plan: { needs: ['Search movies and shows by city', 'See seats live', 'Hold a seat for 5 minutes', 'Pay and get a ticket'], numbers: [['Normal day', '10 lakh tickets, about 12 per second'], ['Big release', '100 times more for a few minutes, plan for this']],
    api: ['GET /shows/{id}/seats', 'POST /shows/{id}/hold { seats } → hold_id', 'POST /bookings { hold_id, payment_id }'], data: ['shows, seats', 'show_seats: show_id + seat_id (unique), status, held_by, held_until', 'bookings, payments'],
    choices: [['SQL for bookings', 'We need transactions and a unique rule. A double booking is worse than a short error.'], ['Hold in Redis with expiry', 'SET key user NX EX 300 locks and expires in one step. The unique row in SQL is the last guard.'], ['Waiting room for big releases', 'A queue lets in only as many people as the system can serve.']] },
  trap: 'Do not hold a database transaction open while the user pays. That can take minutes. Hold the seat with an expiry time, and keep the final transaction short.',
  say: 'Reading shows and seats goes through a cache. When a user picks a seat, I create a hold with an expiry of five minutes, using an atomic “set if not exists” in Redis. The second user fails at once. After the payment is confirmed, one short SQL transaction marks the seat as booked, with a unique constraint on show and seat. If the user does not pay, the hold expires by itself.',
  follow: [['The payment succeeds after the hold expired. What now?', 'Check the hold in the final transaction. If the seat is gone, refund the money and tell the user. You can also stop payments a little before the hold ends.'], ['How is a flash sale different?', 'You sell a number, not a seat. Decrease the stock with one atomic step that fails at zero, and put buyers in a queue. IRCTC Tatkal and Big Billion Days have the same problem.']],
  quiz: [['What frees a seat when the user closes the app?', 'The expiry time of the hold', 'The CDN', 'The user calls support', 'A nightly restart'], ['Which database for bookings?', 'SQL with a unique rule on show and seat', 'A log file', 'Only a cache', 'Any store without transactions']] },
{ slug: 'design-whatsapp', name: 'Design WhatsApp (chat app)', level: 'Medium', ask1: 1, group: 'cases', scene: chat,
  ask: 'Design one-to-one chat with ticks, offline messages and push notifications.',
  phrase: 'Open wire, save first, tick back', picture: 'A post office that keeps a copy of your letter, delivers it when the person is home, and sends you a receipt.',
  steps: ['Every phone keeps an open connection', 'Save the message before anything else', 'Find the other person and deliver', 'If offline, wait and push', 'When back online, send what was missed'],
  plan: { needs: ['One-to-one and small groups', 'Sent, delivered, read', 'Offline messages', 'Online or last seen'], numbers: [['Users', '5 crore active per day × 40 messages = 200 crore per day'], ['Rate', 'about 23,000 per second, 70,000 at peak'], ['Connections', '1 crore at once ÷ 1 lakh per server = 100 chat servers']],
    api: ['WebSocket: send, ack, typing', 'GET /chats/{id}/messages?after=ID'], data: ['messages: chat_id (shard key), message_id (sorted), sender, text, time', 'Redis: user_id → chat server'],
    choices: [['WebSocket, not polling', 'The server must speak first when a message arrives.'], ['Wide column store such as Cassandra', 'Huge write volume, and we always read one chat in time order.'], ['Groups: send to each member', 'Fine for small groups. Very big channels should be read by the members when they open them.']] },
  trap: 'Do not use the phone’s clock to sort messages. Clocks are wrong. Use an ID from the server that grows inside each chat.',
  say: 'Each client keeps a WebSocket to a chat server, and Redis knows which server holds which user. When a message comes in, the server saves it, answers with “sent”, finds the server of the receiver and forwards it. The receiver confirms, and the sender sees “delivered”. If the receiver is offline, the message stays stored and a push notification goes out. On reconnect the client asks for everything after its last message ID. Messages are sharded by chat ID.',
  follow: [['What is end-to-end encryption?', 'Phones encrypt with keys that only they have. The server carries messages but cannot read them.'], ['The same message arrives twice. What do you do?', 'Each message has a unique ID from the sender’s phone. The receiver ignores an ID it already has.']],
  quiz: [['What happens before the first tick?', 'The server saves the message', 'The receiver reads it', 'The phone deletes it', 'The CDN copies it'], ['How does server 1 find the server of the receiver?', 'A lookup in a shared store such as Redis', 'It asks all users', 'By the phone’s clock', 'By DNS name of the user']] },
{ slug: 'design-upi-payment', name: 'Design a UPI payment system', level: 'Hard', ask1: 1, group: 'cases', scene: upi, modes: ['Payment works', 'Something breaks'],
  ask: 'Design a payment flow like PhonePe, Google Pay or Paytm. Money must never be lost or taken twice.',
  phrase: 'Debit first, credit next, same ID every time', picture: 'You hand money to a friend through a cousin. The cousin writes both steps in a diary, so any fight can be settled.',
  steps: ['Create one payment with one ID', 'Take money from the payer', 'Give money to the shop, or find out what happened', 'Tell both sides, and make retries safe', 'Write a ledger, and fix what went wrong'],
  plan: { needs: ['Pay a UPI ID or QR code', 'Clear status: success, failed, pending', 'Never debit twice', 'History and refunds'], numbers: [['Example load', '10 crore payments per day, about 1,200 per second'], ['Peak', '3 to 5 times more in the evening and on sale days']],
    api: ['POST /payments { idempotency_key, to, amount } → { id, status }', 'GET /payments/{id}', 'Callback from the bank or NPCI'], data: ['payments: id, key (unique), from, to, amount, status', 'ledger: payment_id, account, +/− amount (only add, never edit)'],
    choices: [['SQL and strong consistency', 'For money, a short error is better than a wrong balance. We choose CP.'], ['Status machine', 'CREATED → DEBITED → SUCCESS, or FAILED, or REFUNDED. Each step is allowed once.'], ['Events after the payment', 'SMS, cashback and analytics read from a queue and cannot slow down the payment.']] },
  trap: 'A timeout does not mean failure. Never answer “failed” when you do not know. Mark it as pending and check the status with the same ID.',
  say: 'The app sends a payment with an idempotency key. The service saves it as created, and NPCI routes a debit to the payer’s bank and then a credit to the receiver’s bank. If any answer is missing, the payment is pending and we ask again with the same ID, so nothing happens twice. If the credit fails, the debit is reversed. All movements go into a double-entry ledger, and a daily reconciliation compares our records with the bank.',
  follow: [['How do you build idempotency?', 'Put a unique index on the key. The first request inserts the row. A repeat finds the row and gets the saved answer.'], ['Why not one big transaction over both banks?', 'Two banks do not share a database, and holding locks over a slow network is dangerous. So we use small steps and an undo step. This is a saga.']],
  quiz: [['The bank does not answer in time. What does the app show?', 'Pending', 'Failed', 'Success', 'Nothing'], ['What stops a double debit on a retry?', 'The same payment ID', 'A faster network', 'A second bank', 'A longer PIN']] },
{ slug: 'design-ola-uber', name: 'Design Ola or Uber (cab booking)', level: 'Hard', ask1: 2, group: 'cases', scene: cab,
  ask: 'Match a rider with a nearby driver in a few seconds, in a city with thousands of cars.',
  phrase: 'Cut the city into squares, search only nearby', picture: 'You lost your friend at a mela. You look around you first, not in every tent.',
  steps: ['Drivers send their location all the time', 'Search the rider’s square and the 8 around it', 'Offer the ride to the nearest driver', 'One driver accepts and is locked', 'Track the trip live'],
  plan: { needs: ['Rider sees cars nearby', 'Match in a few seconds', 'Live tracking', 'Fare and payment'], numbers: [['Drivers online', '2 lakh, one update every 4 seconds = 50,000 writes per second'], ['Rides', '20 lakh per day, about 23 per second']],
    api: ['WebSocket: driver location', 'POST /rides { from, to }', 'POST /rides/{id}/accept'], data: ['Redis: square → drivers with last position', 'rides: id, rider, driver, status, fare'],
    choices: [['Locations in memory, not in SQL', '50,000 small writes per second, and only the newest position matters.'], ['Geohash or H3 squares', 'A search becomes a lookup of 9 keys, not a distance check for every car.'], ['Lock the driver during an offer', 'So one driver cannot get two rides.']] },
  trap: 'Do not search only the rider’s own square. A car 20 metres away can be in the next one.',
  say: 'Drivers send their position every few seconds, and I keep it in memory, grouped by geohash. For a request I read the rider’s square and its eight neighbours, sort drivers by arrival time, and offer the ride to one driver at a time with a short timeout. Acceptance is an atomic update, so only one ride gets the driver. The trip is a state machine in SQL, and live tracking goes over WebSocket.',
  follow: [['What is surge pricing?', 'For each square, compare open requests with free drivers. When demand is much higher, raise the price.'], ['What if there are no drivers in the 9 squares?', 'Search a wider ring, step by step, up to a limit, then tell the rider.']],
  quiz: [['Where do you keep live driver locations?', 'In memory, by square', 'In a SQL table with history', 'On the CDN', 'On the rider’s phone'], ['Why check the 8 squares around?', 'The nearest car may be just over the border', 'To make the map nicer', 'To count drivers', 'Because geohash is wrong']] },
{ slug: 'design-swiggy-zomato', name: 'Design Swiggy or Zomato (food delivery)', level: 'Medium', ask1: 2, group: 'cases', scene: food,
  ask: 'Design ordering, the restaurant side, rider assignment and live tracking.',
  phrase: 'One order, one state, many listeners', picture: 'A relay race. The baton is the order, and only one runner holds it at a time.',
  steps: ['Place the order', 'Write one event, and let others react', 'Move the order state by state', 'Assign a rider and track the trip', 'Finish, or cancel and refund'],
  plan: { needs: ['Find restaurants nearby', 'Order and pay', 'Restaurant accepts', 'Rider and live tracking'], numbers: [['Orders', '20 lakh per day. Dinner peak about 200 per second'], ['Reads', 'menu views are 100 times more, so cache menus']],
    api: ['GET /restaurants?lat=&lng=', 'POST /orders', 'PATCH /orders/{id}/status', 'WebSocket: rider position'], data: ['restaurants, menu_items', 'orders: id, user, restaurant, rider, status, total', 'order_events: order_id, status, time'],
    choices: [['Events through Kafka', 'New features such as loyalty points can listen without a change in the order service.'], ['Status machine', 'A wrong jump, such as Delivered before Picked up, is refused.'], ['Search in Elasticsearch', 'Text search with place and rating is slow in plain SQL.']] },
  trap: 'Save the order and send the event together. If the app crashes in between, the restaurant never hears about it. Use an outbox table in the same transaction.',
  say: 'I split it into restaurant search, orders, delivery and notifications. The order service saves the order and publishes events. The restaurant app, rider assignment and notifications react to them. The order is a state machine from placed to delivered. Riders are matched by distance and by when the food will be ready. Rider positions stay in memory and reach the user over WebSocket. Menus are cached.',
  follow: [['How do you guess the delivery time?', 'Cooking time plus travel time to the shop plus travel time to you, from past data for that shop, hour and area.'], ['Two items are sold out after payment. What now?', 'The restaurant rejects or changes the order, and an event starts a full or partial refund.']],
  quiz: [['Why use events between services?', 'Others can react without the order service calling them', 'To save disk', 'To avoid databases', 'To make the menu longer'], ['Which jump must be refused?', 'Placed → Delivered', 'Placed → Accepted', 'Accepted → Cooking', 'Picked up → Delivered']] },
{ slug: 'design-instagram-feed', name: 'Design the Instagram news feed', level: 'Medium', ask1: 2, group: 'cases', scene: feed, modes: ['Push (on write)', 'Pull (on read)', 'Hybrid'],
  ask: 'A user opens the app and sees new posts from the people they follow. How do you build that list?',
  phrase: 'Cook before, cook on order, or both', picture: 'A thali place cooks before you come. A dosa place cooks when you order. Smart kitchens do both.',
  steps: ['Someone posts', 'What happens at the time of posting', 'What happens when a follower opens the app', 'Where it breaks'],
  table: [['', 'Push', 'Pull', 'Hybrid'], ['Post', 'Slow for stars', 'Fast', 'Fast'], ['Open the app', 'Very fast', 'Slow', 'Fast'], ['Storage', 'High', 'Low', 'Medium'], ['Problem', '5 crore copies for a star', 'Heavy reads', 'More code']],
  plan: { needs: ['Post photo or video', 'Follow people', 'Feed of new posts, newest or best first'], numbers: [['Users', '5 crore per day, each opens the feed 10 times = 5,800 per second'], ['Posts', '50 lakh per day, about 58 per second'], ['Photos', '50 lakh × 1 MB = 5 TB per day']],
    api: ['POST /posts', 'GET /feed?cursor=ID&limit=20'], data: ['posts: id, user_id, media_url, time', 'follows: follower_id, followee_id', 'feed cache: user_id → last 500 post IDs'],
    choices: [['Photos in object storage and CDN', 'The database keeps only the link.'], ['Cursor, not page number', 'New posts would shift pages, and you would see the same post twice.'], ['Only IDs in the feed', 'If a post is edited or deleted, you change it in one place.']] },
  trap: 'Name the celebrity problem before the interviewer does. It is the reason this question exists.',
  say: 'There are far more reads than posts, so I prepare feeds before. When a normal user posts, workers add the post ID to the cached feed of each follower. For users with very many followers I skip that, and mix their posts in when someone reads the feed. The feed cache keeps the last few hundred IDs per user. Photos are in object storage behind a CDN. Paging uses a cursor.',
  follow: [['What about people who have not opened the app for months?', 'Do not push to them. Build their feed when they come back.'], ['How do you rank the feed?', 'First collect a few hundred candidates, then score them by how close you are, how new and how popular they are.']],
  quiz: [['Why is push bad for a film star?', 'One post means crores of copies', 'Stars post no photos', 'It makes reading slow', 'It needs no cache'], ['Where do photos live?', 'Object storage behind a CDN', 'In the feed cache', 'In a SQL column', 'In the queue']] },
{ slug: 'design-notification-system', name: 'Design a notification system', level: 'Medium', ask1: 2, group: 'cases', scene: notify,
  ask: 'Send push, SMS and email to crores of users, for OTPs and for offers.',
  phrase: 'One door in, one queue per channel', picture: 'A courier office with separate lines for urgent letters and for advertising. The advertising never blocks the urgent line.',
  steps: ['Services call one notification service', 'Check what the user allows', 'Put the message into the right queue', 'Workers send, and try again on failure', 'No doubles, and track every message'],
  plan: { needs: ['Push, SMS, email', 'OTP in seconds, offers can wait', 'User can switch off channels', 'No doubles'], numbers: [['Volume', '10 crore per day, about 1,200 per second'], ['Peak', 'one sale message to 1 crore people in 10 minutes = 17,000 per second']],
    api: ['POST /notifications { id, user_id, template, channel, priority }', 'GET /notifications/{id}'], data: ['preferences: user_id, channel, on/off, quiet hours', 'notifications: id (unique), status, tries'],
    choices: [['Separate queues by channel and priority', 'A slow email provider or a big sale cannot delay an OTP.'], ['Try again with longer and longer waits', 'A provider that is already in trouble does not get flooded.'], ['Two SMS providers', 'If one is down, switch to the other.']] },
  trap: 'Queues deliver “at least once”, so doubles will happen. Keep the ID of each sent message and skip repeats.',
  say: 'All services call one notification service with a message ID. It checks user preferences, fills a template and puts the message into a queue for its channel and priority. Workers take messages and call providers such as FCM or an SMS gateway. On failure they retry with growing waits and then go to a dead letter queue. The ID prevents doubles, and I store the status for tracking. OTPs have their own fast queue.',
  follow: [['How do you send to one crore users?', 'Split the user list into small batches, put the batches in a queue, and let many workers send them within the limits of the provider.'], ['The user turned off offers. Where do you check?', 'Before the queue, and again just before sending, because the choice may change in between.']],
  quiz: [['Why one queue per channel?', 'A slow channel does not block the others', 'To save money', 'Because SMS needs SQL', 'To avoid workers'], ['How do you avoid sending twice?', 'Remember the message ID', 'Send slowly', 'Use only email', 'Restart the workers']] },
]
