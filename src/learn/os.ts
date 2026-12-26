import { Scene, type Shot, type Tone } from './scene.ts'
import type { LearnQ } from './types.ts'

const shots = (f: (s: Scene) => void): Shot[] => { const s = new Scene(); f(s); return s.shots }
const col: Record<string, Tone> = { P1: 'a', P2: 'b', P3: 'g', P4: 'o' }

/** The opening scene of the section: what the OS does when you open an app. */
export const boot = () => shots(s => {
  s.node('u', 'user', 45, 80, 'You').node('d', 'disk', 160, 80, 'Disk').box('ram', 250, 40, 180, 90, '', { cap: 'RAM' }).node('c', 'cpu', 340, 225, 'CPU').box('rq', 110, 210, 150, 34, '', { cap: 'Ready queue' }).link('u', 'd').link('d', 'ram').link('rq', 'c').fly('open music', 'a', 'u', 'd').say(1, 'You tap the music app. It is only a file on the disk. A file at rest is called a program.')
  s.box('app', 262, 55, 70, 60, 'music', 'a').fly('pages', 'a', 'd', 'ram').say(2, 'The OS copies the parts it needs into RAM. This is memory management.')
  s.put('p', 'music', 'a', 'ram', 'rq').say(3, 'The OS makes a process: the program plus its memory, its open files and an ID. It waits in the ready queue.')
  s.box('ch', 345, 55, 70, 60, 'chat', 'b').put('q', 'chat', 'b', [150, 285]).go('p', 'c').tone('g', 'c').say(4, 'The scheduler picks it and gives it the CPU. This is CPU scheduling.')
  s.go('q', 'c').go('p', 'rq').say(4, 'A few milliseconds later it is the turn of the chat app. The switch is so fast that both seem to run together.')
  s.go('p', [160, 285]).go('q', 'rq').tone('b', 'c').fly('song file', 'o', 'd', 'ram').say(5, 'The music app needs the next part of the song. It waits for the disk, and the CPU does other work. This is I/O.')
})
export const bootSteps = ['A program is a file on the disk', 'Load it into memory', 'Make a process and put it in the queue', 'Share the CPU', 'Wait for slow devices without wasting time']

const procThread = () => shots(s => {
  s.box('P', 20, 45, 270, 220, '', { cap: 'Process: browser' }); ['Code', 'Data', 'Heap', 'Files'].forEach((t, i) => s.box(t, 32 + i * 63, 57, 57, 30, t, { fs: 14 })); s.say(1, 'A process is a running program. It owns its memory: code, data, heap and open files.')
  const th = (i: number, n: string) => s.node(`t${i}`, 'thread', 65 + i * 90, 145, n, { tone: 'g' }).box(`st${i}`, 32 + i * 90, 200, 66, 26, 'stack', { fs: 13 }).box(`pc${i}`, 32 + i * 90, 230, 66, 26, 'registers', { fs: 12 })
  th(0, 'Tab').say(2, 'A thread is the part that runs. Each process starts with one thread, which has its own stack and registers.')
  s.tone(undefined, 't0'); th(1, 'Download'); th(2, 'Sound'); s.say(2, 'You can add threads. They run at the same time, for example one draws the page and one downloads.')
  s.tone(undefined, 't1', 't2').tone('g', 'Heap').link('t0', 'Heap').link('t1', 'Heap').link('t2', 'Heap').say(3, 'All threads share the same heap. Talking is easy, but two of them can also spoil the same data.')
  s.del('t0>Heap', 't1>Heap', 't2>Heap').tone(undefined, 'Heap').box('Q', 320, 45, 120, 220, '', { cap: 'Process: music' }).box('qm', 332, 57, 96, 30, 'own memory', { fs: 14 }).node('q0', 'thread', 380, 145, 'Player').box('w', 296, 60, 18, 190, '', 'r').say(4, 'Another process has its own memory. The OS builds a wall between them, so one cannot read the other.')
  s.tone('r', 't1').say(5, 'The download thread touches a wrong address and crashes.')
  s.tone('r', 't0', 't1', 't2', 'P').tone('g', 'q0').say(5, 'The whole browser process dies with all its threads. The music process does not even notice.')
})

const states = () => shots(s => {
  const at: Record<string, [number, number, string]> = { N: [15, 60, 'New'], R: [120, 60, 'Ready'], U: [265, 60, 'Running'], T: [370, 60, 'Terminated'], W: [185, 205, 'Waiting'] }
  Object.entries(at).forEach(([k, [x, y, t]]) => s.box(k, x, y, k === 'T' ? 84 : 78, 46, t, { fs: 14 }))
  s.link('N', 'R', { arrow: true }).link('R', 'U', { arrow: true }).link('U', 'T', { arrow: true }).link('U', 'W', { arrow: true }).link('W', 'R', { arrow: true }); const up = (k: string): [number, number] => [at[k][0] + (k === 'T' ? 42 : 39), at[k][1] + (k === 'W' ? 66 : -16)]
  const only = (...k: string[]) => Object.keys(at).forEach(x => s.tone(k.includes(x) ? 'a' : undefined, x))
  only('N'); s.put('p', 'P1', 'a', up('N')).say(1, 'P1 is being created. The OS makes its record, the PCB.')
  only('R'); s.go('p', up('R')).say(2, 'P1 is in memory and could run. It only waits for a free CPU.')
  only('U'); s.go('p', up('U')).say(3, 'The scheduler dispatches P1. Now its instructions run on the CPU.')
  const t = 'time is up'; only('R'); s.go('p', [230, 25], up('R')).fly(t, 'o', [232, 130]).say(3, 'Its time slice is over, so the timer takes the CPU away. P1 goes back to ready. It did nothing wrong.')
  only('U'); s.go('p', up('U')).say(3, 'Its turn comes again.')
  only('W'); s.go('p', 'U', up('W')).fly('read file', 'o', [350, 190]).say(4, 'P1 asks for a file. The disk is slow, so P1 waits and gives the CPU to someone else.')
  only('R'); s.go('p', up('W'), 'R', up('R')).fly('data is here', 'g', [80, 190]).say(4, 'The data arrives. P1 goes to ready, not directly to running. Many people get this wrong.')
  only('U'); s.go('p', up('U')).say(3, 'It gets the CPU once more and finishes its work.')
  only('T'); s.go('p', up('T')).say(5, 'P1 is terminated. The OS takes back its memory and files.')
})

const switching = () => shots(s => {
  s.node('c', 'cpu', 230, 85, 'CPU').box('r1', 185, 150, 90, 28, 'PC = 104', 'a').box('r2', 185, 182, 90, 28, 'AX = 7', 'a').box('A', 15, 60, 120, 150, '', { cap: 'PCB of P1' }).box('B', 325, 60, 120, 150, '', { cap: 'PCB of P2' })
  const pcb = (x: number, id: string, st: string, pc: string, ax: string, tone?: Tone) => s.box(`${id}s`, x + 10, 72, 100, 28, st, { tone, fs: 14 }).box(`${id}p`, x + 10, 112, 100, 28, pc, { fs: 14 }).box(`${id}a`, x + 10, 152, 100, 28, ax, { fs: 14 })
  pcb(15, 'A', 'running', 'PC = ?', 'AX = ?', 'g'); pcb(325, 'B', 'ready', 'PC = 300', 'AX = 42'); const time = (t: string, tone: Tone) => s.text('t', 230, 262, t, tone)
  time('P1 is working', 'g'); s.say(1, 'P1 is running. PC says which instruction comes next, and AX holds a number it is working with.')
  s.tone('o', 'c').fly('timer!', 'o', [230, 25], 'c'); time('nobody is working', 'r'); s.say(1, 'The timer interrupts. The OS takes control and decides that P2 is next.')
  pcb(15, 'A', 'ready', 'PC = 104', 'AX = 7'); s.tone('a', 'Ap', 'Aa').fly('104', 'a', 'r1', 'Ap').fly('7', 'a', 'r2', 'Aa').say(2, 'Save: copy the registers of P1 into its PCB. This is like a bookmark.')
  s.tone(undefined, 'Ap', 'Aa').box('r1', 185, 150, 90, 28, '', {}).box('r2', 185, 182, 90, 28, '', {}).say(3, 'Change the memory map, so that P2 sees its own memory. The TLB may become useless and must fill again.')
  s.box('r1', 185, 150, 90, 28, 'PC = 300', 'b').box('r2', 185, 182, 90, 28, 'AX = 42', 'b').fly('300', 'b', 'Bp', 'r1').fly('42', 'b', 'Ba', 'r2'); pcb(325, 'B', 'running', 'PC = 300', 'AX = 42', 'g'); s.say(4, 'Load: copy the saved registers of P2 into the CPU.')
  s.tone('g', 'c'); time('P2 is working', 'g'); s.say(5, 'P2 goes on at instruction 300, as if nothing had happened.')
  s.box('b1', 20, 285, 150, 20, 'P1', 'a').box('b2', 172, 285, 26, 20, '', 'r').box('b3', 200, 285, 240, 20, 'P2', 'b'); s.del('t').text('t', 185, 268, 'lost time', 'r').say(5, 'The red part is pure overhead: no program moves forward. Too many switches make the computer slow.')
})

const syscall = () => shots(s => {
  s.box('U', 20, 40, 420, 95, '', { cap: 'User mode', clear: true }).box('K', 20, 175, 420, 110, '', { cap: 'Kernel mode', tone: 'x', clear: true }).node('a', 'proc', 80, 85, 'Your app').node('l', 'book', 230, 85, 'C library').node('k', 'lock', 230, 220, 'Kernel').node('d', 'disk', 385, 220, 'Disk').link('a', 'l').link('l', 'k').link('k', 'd').say(1, 'A normal app runs in user mode. It may calculate, but it may not touch the disk, the network or other processes.')
  s.tone('r', 'a').link('a', 'd', { tone: 'r', dash: true }).say(1, 'If it tries to reach the disk directly, the CPU stops it.')
  s.del('a>d').tone(undefined, 'a').fly('read()', 'a', 'a', 'l').say(2, 'So it asks politely. It calls read(), a small function in the C library.')
  s.tone('o', 'k').fly('trap, no. 0', 'o', 'l', 'k').say(3, 'The library puts the call number in a register and runs a special instruction. The CPU switches to kernel mode.')
  s.fly('allowed?', 'o', 'k', 'k').say(4, 'The kernel checks everything: is the file open, may you read it, is the address yours?')
  s.tone(undefined, 'k').fly('read', 'b', 'k', 'd').say(4, 'Only then it talks to the disk.')
  s.fly('data', 'g', 'd', 'k', 'l', 'a').tone('g', 'a').say(5, 'The data is copied to your app, and the CPU goes back to user mode.')
})

const forks = (m: number) => shots(s => {
  s.node('i', 'proc', 80, 65, 'init', { sub: 'PID 1' }).node('p', 'proc', 230, 65, 'Parent', { sub: 'PID 50' }).link('i', 'p').box('t', 285, 170, 155, 100, '', { cap: 'Process table' }).box('t1', 297, 180, 131, 26, '50  running', { fs: 14 }).say(1, 'A parent process is running. The OS keeps one line for each process in its table.')
  s.node('c', 'proc', 150, 205, 'Child', { sub: 'PID 51', tone: 'g' }).link('p', 'c').box('t2', 297, 210, 131, 26, '51  running', { fs: 14, tone: 'g' }).fly('fork()', 'a', 'p', 'c').say(2, 'It calls fork(). Now there are two almost equal processes. fork() returns 0 in the child, and 51 in the parent.')
  if (!m) {
    s.tone('x', 'c').set('t2', { t: '51  zombie', tone: 'o' }).fly('exit(0)', 'o', 'c', 'p').say(3, 'The child finishes first. Its memory is gone, but its line stays, because the parent has not read the result yet. This is a zombie.')
    s.tone('o', 'p').say(4, 'If the parent never asks, zombies pile up. They use no memory, but they use up process IDs.')
    s.tone('g', 'p').fly('wait()', 'g', 'p', 'c').say(5, 'The parent calls wait() and reads the exit code.')
    s.del('c', 'p>c', 't2').say(5, 'Now the OS removes the line. The zombie is gone. You cannot kill a zombie, because it is already dead.')
  } else {
    s.tone('r', 'p').set('t1', { t: '50  ended', tone: 'x' }).say(3, 'This time the parent ends first, while the child is still working. The child is now an orphan.')
    s.del('p', 'i>p', 'p>c', 't1').tone('o', 'c').say(4, 'The child does not stop. It only has no parent any more.')
    s.tone('g', 'i').tone(undefined, 'c').link('i', 'c').say(4, 'The OS gives it to init, the process with ID 1. On Linux it can also be a nearer “subreaper”.')
    s.tone('x', 'c').set('t2', { t: '51  ended', tone: 'x' }).fly('wait()', 'g', 'i', 'c').say(5, 'When the child ends, init calls wait() and cleans up. So an orphan is harmless.')
  }
})

const ipc = (m: number) => shots(s => {
  s.node('a', 'proc', 70, 90, 'Process A').node('b', 'proc', 390, 90, 'Process B').box('w', 224, 40, 12, 95, '', 'r').say(1, 'Two processes want to work together, but the OS keeps their memory apart.')
  if (!m) {
    s.del('w').box('m', 170, 65, 120, 50, '', { cap: 'Shared memory', tone: 'b' }).link('a', 'm').link('b', 'm').say(2, 'Shared memory: the OS maps one piece of RAM into both of them. The OS helps once, at the start.')
    s.fly('photo', 'a', 'a', 'm').set('m', { t: 'photo' }).say(3, 'A writes a big photo there. No copy, no system call. This is the fastest way.')
    s.fly('photo', 'g', 'm', 'b').tone('g', 'b').say(3, 'B reads it from the same place.')
    s.tone('r', 'm').tone(undefined, 'b').set('m', { t: 'pho?o' }).fly('new', 'r', 'a', 'm').fly('read', 'r', 'b', 'm').say(4, 'But if A writes while B reads, B sees half old and half new data.')
    s.node('l', 'lock', 230, 220, 'Semaphore', { tone: 'g' }).link('l', 'm').tone('b', 'm').set('m', { t: 'photo' }).say(4, 'So they need their own lock, such as a semaphore. Fast, but you must be careful.')
  } else {
    s.del('w').box('K', 130, 165, 200, 90, '', { cap: 'Kernel', tone: 'x' }); [0, 1, 2].forEach(i => s.box(`q${i}`, 148 + i * 56, 192, 52, 34, '', { dash: true })); s.link('a', 'q0').link('q2', 'b', { arrow: true }).say(2, 'Message passing: the kernel keeps a small buffer between them, for example a pipe.')
    s.set('q2', { t: 'Hi', tone: 'a' }).fly('Hi', 'a', 'a', 'q0', 'q2').say(3, 'A calls write(). The kernel copies the message into its buffer.')
    s.set('q2', { t: '', tone: undefined }).fly('Hi', 'g', 'q2', 'b').tone('g', 'b').say(3, 'B calls read(). The kernel copies it out. Two copies and two system calls.')
    s.tone('x', 'b').fly('read()', 'x', 'b', 'q2').say(4, 'If the pipe is empty, B simply sleeps until something arrives. The kernel does this for you.')
    s.tone(undefined, 'b').say(4, 'Slower, but simple and safe. This is what the | sign does in a terminal: ls | grep txt.')
  }
})

export interface Job { n: string; at: number; burst: number; pr: number }
export const jobs: Job[] = [{ n: 'P1', at: 0, burst: 5, pr: 3 }, { n: 'P2', at: 1, burst: 3, pr: 1 }, { n: 'P3', at: 2, burst: 1, pr: 4 }, { n: 'P4', at: 3, burst: 2, pr: 2 }]
/** Runs a real scheduler and returns the blocks of the Gantt chart. A process that arrives at the end of a slice queues before the one that just ran. */
export function plan(m: number, js: Job[] = jobs) {
  const left = Object.fromEntries(js.map(j => [j.n, j.burst])), q: Job[] = [], out: { n: string; from: number; to: number; ready: string[] }[] = [], end: Record<string, number> = {}; let t = 0, seen = 0
  const come = (to: number) => { while (seen < js.length && js[seen].at <= to) q.push(js[seen++]) }
  come(0)
  while (q.length || seen < js.length) {
    if (!q.length) { t = js[seen].at; come(t); continue }
    const best = m === 1 ? q.reduce((b, j) => left[j.n] < left[b.n] ? j : b) : m === 3 ? q.reduce((b, j) => j.pr < b.pr ? j : b) : q[0]
    q.splice(q.indexOf(best), 1); const run = m === 2 ? Math.min(2, left[best.n]) : left[best.n]
    out.push({ n: best.n, from: t, to: t + run, ready: q.map(j => j.n) }); t += run; left[best.n] -= run; come(t); if (left[best.n]) q.push(best); else end[best.n] = t
  }
  const wait = Object.fromEntries(js.map(j => [j.n, end[j.n] - j.at - j.burst]))
  return { out, wait, avg: js.reduce((x, j) => x + wait[j.n], 0) / js.length }
}
const schedule = (m: number) => shots(s => {
  const { out, wait, avg } = plan(m), X = 25, U = 37
  ;['', 'arrives', 'needs', ...(m === 3 ? ['priority'] : [])].forEach((h, r) => { if (h) s.text(`h${r}`, 90, 35 + r * 22, h, { fs: 14, at: 'e', tone: 'x' }) })
  jobs.forEach((j, i) => { const x = 125 + i * 48; s.box(`j${i}`, x - 20, 14, 40, 26, j.n, col[j.n]).text(`a${i}`, x, 57, String(j.at), { fs: 14 }).text(`b${i}`, x, 79, String(j.burst), { fs: 14 }); if (m === 3) s.text(`c${i}`, x, 101, String(j.pr), { fs: 14 }) })
  s.node('cpu', 'cpu', 390, 60, 'CPU'); s.box('rq', 100, 128, 200, 36, '', { cap: '' }).text('rql', 90, 146, 'ready', { fs: 14, at: 'e' }); for (let t = 0; t <= 11; t++) s.text(`x${t}`, X + t * U, 262, String(t), { fs: 13, tone: 'x' })
  s.say(1, ['First come, first served: whoever arrives first runs first, until it is done.', 'Shortest job first: when the CPU is free, take the process that needs the least time.', 'Round robin: everyone gets 2 units of time, then goes to the end of the queue.', 'Priority: when the CPU is free, take the most important process. Here 1 is the highest.'][m])
  const inQ: string[] = [], shown = new Set<string>()
  out.forEach((b, k) => {
    for (const n of inQ) if (!b.ready.includes(n) && n !== b.n) s.del(`q${n}`)
    b.ready.forEach((n, i) => s.put(`q${n}`, n, col[n], [125 + i * 42, 146]))
    if (s.has(`q${b.n}`)) s.go(`q${b.n}`, 'cpu'); else s.put(`q${b.n}`, b.n, col[b.n], [125, 146], 'cpu')
    inQ.splice(0, inQ.length, ...b.ready, b.n)
    s.tone(col[b.n], 'cpu').box(`g${k}`, X + b.from * U, 205, (b.to - b.from) * U - 2, 40, b.n, col[b.n])
    const j = jobs.find(q => q.n === b.n)!, why = m === 0 ? `${b.n} was first in line.` : m === 1 ? b.ready.length ? `${b.n} is the shortest one that is here now.` : `Only ${b.n} is here.` : m === 3 ? b.ready.length ? `${b.n} has priority ${j.pr}, the best one here now.` : `Only ${b.n} is here.` : shown.has(b.n) ? `${b.n} gets its next turn.` : `First turn for ${b.n}.`
    shown.add(b.n); s.say(2, `Time ${b.from} to ${b.to}: ${why}${m === 2 && b.to - b.from === 2 && out.slice(k + 1).some(o => o.n === b.n) ? ' It is not done, so it queues again.' : ''}`)
  })
  inQ.forEach(n => s.del(`q${n}`)); s.tone(undefined, 'cpu').del('rq', 'rql'); jobs.forEach((j, i) => s.text(`w${i}`, 125 + i * 48, 146, String(wait[j.n]), { tone: wait[j.n] > 5 ? 'r' : 'g' })); s.text('wl', 90, 146, 'waited', { fs: 14, at: 'e' })
  s.say(3, 'Waiting time = finish − arrival − time needed. The row shows it for each process.')
  s.box('avg', 130, 278, 200, 28, `average wait ${avg}`, 'g').say(4, [`Average wait ${avg}. The long P1 came first, so short ones had to stand behind it. This is the convoy effect.`, `Average wait ${avg}, the lowest here. The problem: long jobs may wait forever if short ones keep coming. And real systems must guess the length.`, `Average wait ${avg}. Not the lowest, but everybody starts early. That is why it feels good for people using the computer.`, `Average wait ${avg}. Unimportant processes may starve. The cure is aging: the longer you wait, the higher your priority.`][m])
})

const race = (m: number) => shots(s => {
  s.node('a', 'thread', 70, 90, 'Thread A').node('b', 'thread', 390, 90, 'Thread B').box('bal', 170, 60, 120, 50, '100', { cap: 'balance', fs: 20 }).link('a', 'bal').link('b', 'bal').box('ra', 30, 160, 80, 28, '', { dash: true }).box('rb', 350, 160, 80, 28, '', { dash: true }).say(1, 'The balance is 100. Two threads each want to add 50. The right answer at the end is 200.')
  const r = (id: string, t: string, tone?: Tone) => s.set(id, { t, tone, dash: !t }), bal = (t: string, tone?: Tone) => s.set('bal', { t, tone })
  if (!m) {
    r('ra', 'has 100', 'a'); s.fly('100', 'a', 'bal', 'a').say(2, 'balance += 50 looks like one step, but it is three: read, add, write. A reads 100.')
    r('rb', 'has 100', 'b'); s.fly('100', 'b', 'bal', 'b').say(2, 'Exactly now the OS switches to B. B also reads 100.')
    r('ra', 'has 150', 'a'); r('rb', 'has 150', 'b'); s.say(3, 'Both add 50 in their own register. Both have 150.')
    bal('150', 'a'); s.fly('150', 'a', 'a', 'bal').say(3, 'A writes 150.')
    bal('150', 'r'); s.fly('150', 'b', 'b', 'bal').say(3, 'B writes 150 over it. The work of A is lost.')
    s.text('t', 230, 225, '150, but it should be 200', 'r').say(4, 'This is a race condition: the result depends on who runs when. It may work 1,000 times and fail once.')
  } else {
    s.node('l', 'lock', 230, 215, 'Mutex', { tone: 'g', sub: 'free' }).link('a', 'l').link('b', 'l').set('l', { tone: 'a', sub: 'held by A' }).fly('lock', 'a', 'a', 'l').say(5, 'The part that touches the balance is the critical section. A takes the lock before it enters.')
    s.tone('x', 'b').fly('lock?', 'r', 'b', 'l').say(5, 'B wants to enter too, but the lock is taken. B sleeps.')
    r('ra', 'has 150', 'a'); bal('150', 'a'); s.fly('100', 'a', 'bal', 'a').fly('150', 'a', 'a', 'bal').say(5, 'A reads, adds and writes without anyone in between. The balance is 150.')
    r('ra', ''); s.set('l', { tone: 'b', sub: 'held by B' }).tone(undefined, 'b').fly('unlock', 'g', 'a', 'l').say(5, 'A unlocks. B wakes up and takes the lock.')
    r('rb', 'has 200', 'b'); bal('200', 'g'); s.fly('150', 'b', 'bal', 'b').fly('200', 'g', 'b', 'bal').say(5, 'B reads the new value 150 and writes 200. Correct, every time.')
  }
})

const mutexSem = (m: number) => shots(s => {
  if (!m) {
    s.box('room', 270, 50, 160, 130, '', { cap: 'Room with one key' }).node('k', 'lock', 190, 230, 'Mutex', { sub: 'free', tone: 'g' });['A', 'B', 'C'].forEach((n, i) => s.node(n, 'thread', 50 + i * 75, 100, `Thread ${n}`, { z: .9 })); s.say(1, 'A mutex is one key for one room. Only the thread that has the key may be inside.')
    s.set('A', { x: 350, y: 110, tone: 'g' }).set('k', { sub: 'owner: A', tone: 'a' }).say(2, 'A locks the mutex and goes in.')
    s.tone('x', 'B', 'C').say(2, 'B and C want to go in too. They sleep outside.')
    s.tone('r', 'k').fly('unlock?', 'r', 'B', 'k').say(3, 'B cannot unlock it. Only the owner, A, may give the key back. This is the big difference from a semaphore.')
    s.set('A', { x: 50, y: 100, tone: undefined }).set('B', { x: 350, y: 110, tone: 'g' }).set('k', { sub: 'owner: B', tone: 'a' }).say(4, 'A comes out and unlocks. B is woken up and goes in.')
  } else {
    let n = 3; const count = () => s.text('n', 350, 235, `count = ${n}`, { fs: 20, tone: n ? 'g' : 'r' })
    ;[0, 1, 2].forEach(i => s.box(`s${i}`, 265 + i * 58, 70, 54, 80, '', { dash: true, cap: `${i + 1}` })); s.node('g', 'gate', 190, 235, 'Semaphore'); count();['A', 'B', 'C', 'D'].forEach((c, i) => s.node(c, 'car', 45 + (i % 2) * 80, 60 + Math.floor(i / 2) * 90, c, { z: .75 })); s.say(1, 'A counting semaphore is a counter. This parking has 3 places, so the count starts at 3.')
    ;['A', 'B', 'C'].forEach((c, i) => { n--; count(); s.set(c, { x: 292 + i * 58, y: 105, tone: 'g' }).say(2, `${c} calls wait(). The count goes from ${n + 1} to ${n}, and ${c} goes in.`) })
    s.tone('x', 'D').say(2, 'D calls wait(). The count is 0, so D sleeps at the gate.')
    n++; count(); s.set('A', { x: 45, y: 60, tone: undefined }).say(3, 'A leaves and calls signal(). The count goes up. Anyone may call signal(), there is no owner.')
    n--; count(); s.set('D', { x: 292, y: 105, tone: 'g' }).say(4, 'D wakes up and takes the free place. Use this for things you have N of, such as 10 database connections.')
  }
})

const producer = () => shots(s => {
  const N = 3, buf: number[] = []; let made = 0
  s.node('p', 'worker', 60, 90, 'Producer').node('c', 'user', 400, 90, 'Consumer'); [0, 1, 2].forEach(i => s.box(`b${i}`, 146 + i * 58, 68, 54, 44, '', { dash: true })); s.link('p', 'b0').link('b2', 'c', { arrow: true })
  const nums = () => s.text('e', 120, 205, `empty = ${N - buf.length}`, { fs: 17, tone: N - buf.length ? 'g' : 'r' }).text('f', 340, 205, `full = ${buf.length}`, { fs: 17, tone: buf.length ? 'g' : 'r' })
  const draw = () => { [0, 1, 2].forEach(i => { if (!buf[i] && s.has(`i${i}`)) s.del(`i${i}`) }); buf.forEach((x, i) => s.box(`i${i}`, 148 + i * 58, 70, 50, 40, String(x), 'o')); nums() }
  nums(); s.say(1, 'The cook puts plates on a counter with 3 places, and a guest takes them. The two semaphores count the free and the filled places.')
  s.tone('x', 'c').say(3, 'The guest is hungry, but full is 0. wait(full) puts the guest to sleep.')
  const make = (note: string) => { buf.push(++made); draw(); s.fly(String(made), 'o', 'p', 'b0').say(2, note) }
  s.tone('g', 'c'); make('The cook does wait(empty), takes the lock, puts plate 1 down, unlocks, and does signal(full). The guest wakes up.')
  s.tone(undefined, 'c'); buf.shift(); draw(); s.fly('1', 'g', 'b0', 'c').say(3, 'The guest does wait(full), takes the plate, and does signal(empty).')
  make('Now the cook is faster. Plate 2.'); make('Plate 3.'); make('Plate 4. The counter is full.')
  s.tone('x', 'p').say(4, 'empty is 0, so wait(empty) puts the cook to sleep. Without this, plates would fall on the floor.')
  buf.shift(); draw(); s.tone('g', 'p').fly('2', 'g', 'b0', 'c').say(4, 'The guest takes one. signal(empty) wakes the cook.')
  s.tone(undefined, 'p').node('l', 'lock', 230, 260, '', { tone: 'a', z: .8 }).text('lt', 262, 262, 'mutex', { at: 's' }).link('l', 'b1').say(5, 'The third part is a mutex around the counter, so two hands never touch the same place. Order matters: first wait(empty), then lock.')
})

const deadlock = () => shots(s => {
  const cond = ['1 one at a time', '2 hold and wait', '3 no taking away', '4 circle']
  s.node('p1', 'thread', 80, 120, 'Thread 1').node('p2', 'thread', 270, 120, 'Thread 2').node('r1', 'lock', 175, 45, 'Lock A').node('r2', 'lock', 175, 205, 'Lock B'); cond.forEach((c, i) => s.box(`c${i}`, 330, 40 + i * 52, 122, 34, c, { fs: 13, tone: 'x' })); s.say(1, 'Two threads both need lock A and lock B to do their work.')
  s.link('r1', 'p1', { arrow: true, tone: 'g' }).tone('o', 'c0').say(1, 'Thread 1 takes A. A lock belongs to one thread at a time. That is condition 1, mutual exclusion.')
  s.link('r2', 'p2', { arrow: true, tone: 'g' }).say(1, 'At the same moment thread 2 takes B.')
  s.link('p1', 'r2', { arrow: true, tone: 'r', dash: true }).tone('o', 'c1').say(2, 'Thread 1 now wants B, but thread 2 has it. Thread 1 waits and keeps A. Condition 2, hold and wait.')
  s.tone('o', 'c2').say(2, 'Nobody can pull a lock out of a thread’s hand. Condition 3, no preemption.')
  s.link('p2', 'r1', { arrow: true, tone: 'r', dash: true }).tone('r', 'p1', 'p2', 'c0', 'c1', 'c2', 'c3').say(3, 'Thread 2 wants A. Follow the arrows: they make a circle. Condition 4, circular wait. Both wait forever.')
  s.del('p2>r1', 'r2>p2').tone(undefined, 'p1', 'p2').tone('x', 'c0', 'c1', 'c2').tone('g', 'c3').set('c3', { t: 'no circle' }).link('p2', 'r1', { arrow: true, dash: true, tone: 'o' }).link('r2', 'p1', { arrow: true, tone: 'g' }).del('p1>r2').say(4, 'Break one condition and it cannot happen. The usual way: everyone takes A first, then B. Thread 2 waits for A with empty hands.')
  s.del('r1>p1', 'r2>p1', 'p2>r1').tone('g', 'p1', 'p2').link('r1', 'p2', { arrow: true, tone: 'g' }).link('r2', 'p2', { arrow: true, tone: 'g' }).say(4, 'Thread 1 finishes and gives both back. Now thread 2 gets both. No deadlock.')
})

export const bank = { alloc: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]], max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]], free: [3, 3, 2] }
export function safeOrder() {
  const free = [...bank.free], done = new Set<number>(), log: { i: number; ok: boolean; free: number[] }[] = []; let i = 0, idle = 0
  while (done.size < 5 && idle < 5) { if (!done.has(i)) { const ok = bank.max[i].every((x, k) => x - bank.alloc[i][k] <= free[k]); if (ok) { bank.alloc[i].forEach((x, k) => { free[k] += x }); done.add(i); idle = 0 } else idle++; log.push({ i, ok, free: [...free] }) } else idle++; i = (i + 1) % 5 }
  return { order: [...done], log }
}
const banker = () => shots(s => {
  const y = (i: number) => 52 + i * 34;['has', 'may need', 'still needs'].forEach((h, k) => s.text(`h${k}`, 105 + k * 88, 34, h, { fs: 14, tone: 'x' }))
  for (let i = 0; i < 5; i++) { s.box(`n${i}`, 12, y(i), 42, 28, `P${i}`).box(`a${i}`, 66, y(i), 78, 28, bank.alloc[i].join(' ')).box(`m${i}`, 154, y(i), 78, 28, bank.max[i].join(' ')).box(`d${i}`, 242, y(i), 78, 28, bank.max[i].map((x, k) => x - bank.alloc[i][k]).join(' '), 'b') }
  s.box('f', 350, 110, 95, 40, bank.free.join(' '), { cap: 'free now', tone: 'g', fs: 18 }).say(1, 'Three kinds of resources, for example 10 printers, 5 scanners, 7 disks. “Still needs” is “may need” minus “has”.')
  const order: string[] = []
  safeOrder().log.forEach(({ i, ok, free }) => {
    if (!ok) { s.tone('r', `d${i}`).say(2, `P${i} still needs ${bank.max[i].map((x, k) => x - bank.alloc[i][k]).join(' ')}. Not enough is free, so skip it for now.`); s.tone('b', `d${i}`); return }
    order.push(`P${i}`); s.tone('g', `d${i}`, `n${i}`).fly(bank.alloc[i].join(' '), 'g', `a${i}`, 'f').set('f', { t: free.join(' ') }).box('o', 30, 245, 400, 32, order.join('  →  '), { cap: '', tone: 'a', fs: 16 }).say(3, `P${i} can get all it needs. It finishes and gives back what it had. Free is now ${free.join(' ')}.`)
    s.tone('x', `n${i}`, `a${i}`, `m${i}`, `d${i}`)
  })
  s.tone('g', 'o').say(4, `Everyone can finish in this order, so the state is safe. If no order exists, it is unsafe, and the OS says “wait” to the request.`)
})

export const PAGE = 4, table = [5, 2, 7, 0]
const paging = () => shots(s => {
  const la = 9, p = Math.floor(la / PAGE), o = la % PAGE, f = table[p], pa = f * PAGE + o
  ;[0, 1, 2, 3].forEach(i => s.box(`p${i}`, 20, 50 + i * 42, 70, 36, `page ${i}`, { fs: 14 })); s.text('t1', 55, 30, 'process').text('t2', 405, 24, 'RAM'); [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => s.box(`f${i}`, 370, 36 + i * 29, 70, 25, table.includes(i) ? `page ${table.indexOf(i)}` : '', { fs: 13, ...(table.includes(i) ? {} : { dash: true }) }).text(`n${i}`, 358, 49 + i * 29, String(i), { fs: 13, tone: 'x', at: 'e' })); s.say(1, 'Cut the memory of a process into equal pages, and RAM into frames of the same size. Any page fits in any frame.')
  ;[0, 1, 2, 3].forEach(i => s.box(`e${i}`, 185, 50 + i * 42, 80, 36, `${i} → ${table[i]}`)); s.text('t3', 225, 30, 'page table').say(1, 'The page table remembers where each page went. The pages do not need to be next to each other.')
  s.box('la', 20, 240, 150, 30, `address ${la}`, 'a').say(2, `The CPU wants address ${la}. The page size here is ${PAGE} bytes. Real systems use 4 KB.`)
  s.set('la', { t: `page ${p}, offset ${o}` }).tone('a', `p${p}`).say(2, `${la} ÷ ${PAGE} = ${p}, remainder ${o}. So it is page ${p}, byte ${o} inside the page.`)
  s.tone('a', `e${p}`).link('la', `e${p}`).link(`e${p}`, `f${f}`).fly(`page ${p}?`, 'a', 'la', `e${p}`).say(3, `Look at row ${p} of the page table. Page ${p} is in frame ${f}.`)
  s.tone('g', `f${f}`).box('pa', 185, 240, 160, 30, `${f} × ${PAGE} + ${o} = ${pa}`, { tone: 'g' }).fly(`frame ${f}`, 'g', `e${p}`, `f${f}`).say(4, `Real address = frame × page size + offset = ${f} × ${PAGE} + ${o} = ${pa}. The offset never changes.`)
  s.node('tlb', 'cache', 137, 135, 'TLB', { tone: 'g', z: .8, sub: `${p} → ${f}` }).say(5, 'The page table is itself in RAM, so every access would need two trips. The TLB, a tiny cache in the CPU, remembers the last pages and saves the first trip.')
})

const fault = () => shots(s => {
  s.box('v', 15, 40, 90, 190, '', { cap: 'Process sees' }); [0, 1, 2, 3, 4].forEach(i => s.box(`p${i}`, 25, 50 + i * 35, 70, 30, `page ${i}`, { fs: 14, tone: i < 2 ? 'g' : undefined })); s.box('ram', 180, 40, 90, 125, '', { cap: 'RAM' }); [0, 1, 2].forEach(i => s.box(`f${i}`, 190, 50 + i * 37, 70, 32, i < 2 ? `page ${i}` : '', { fs: 14, dash: i > 1, tone: i < 2 ? 'g' : undefined })); s.node('d', 'disk', 395, 100, 'Disk').node('k', 'lock', 225, 230, 'OS').link('d', 'ram').link('k', 'ram').link('k', 'd').say(1, 'The process sees five pages, but RAM holds only two of them. The rest stay on the disk. This is virtual memory.')
  s.tone('a', 'p1').fly('page 1', 'g', 'p1', 'f1').say(1, 'It uses page 1. That page is in RAM, so all is well.')
  s.tone('g', 'p1').tone('r', 'p3').fly('page 3?', 'r', 'p3', 'ram').say(2, 'It uses page 3. The page table says: not in RAM. The CPU raises a page fault.')
  s.tone('o', 'k').fly('fault', 'o', 'p3', 'k').say(2, 'The process stops, and the OS takes over. A page fault is not an error, it happens all the time.')
  s.tone(undefined, 'k').fly('find page 3', 'b', 'k', 'd').say(3, 'The OS checks that the address is allowed, finds a free frame, and asks the disk for the page. Meanwhile another process runs.')
  s.set('f2', { t: 'page 3', tone: 'g', dash: false }).fly('page 3', 'g', 'd', 'f2').say(4, 'The page arrives in the free frame.')
  s.tone('g', 'p3').fly('page 3 → 2', 'g', 'k', 'ram').say(5, 'The OS writes the new place into the page table.')
  s.fly('try again', 'g', 'p3', 'f2').say(5, 'The same instruction runs again, and this time it works. The program never knew.')
  s.text('t', 225, 292, 'RAM about 100 ns, disk about 100,000 ns', { fs: 14, tone: 'o' }).say(5, 'A fault costs a lot of time, even with an SSD. A few are fine, many make the system crawl.')
})

export const refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2]
export function replace(m: number, r = refs, F = 3) {
  const fr: (number | null)[] = Array(F).fill(null), born = Array(F).fill(0), used = Array(F).fill(0)
  return r.map((x, t) => {
    let i = fr.indexOf(x), out: number | null = null; const hit = i >= 0
    if (!hit) {
      i = fr.indexOf(null)
      if (i < 0) { const next = fr.map(y => { const k = r.indexOf(y!, t + 1); return k < 0 ? 99 : k }), key = m === 0 ? born : m === 1 ? used : next.map(k => -k); i = key.indexOf(Math.min(...key)); out = fr[i] }
      fr[i] = x; born[i] = t
    }
    used[i] = t; return { x, i, hit, out, fr: [...fr] }
  })
}
const pages = (m: number) => shots(s => {
  const run = replace(m), X = (t: number) => 22 + t * 32; let faults = 0
  refs.forEach((x, t) => s.box(`r${t}`, X(t), 30, 29, 28, String(x))); [0, 1, 2].forEach(i => s.box(`F${i}`, 185, 105 + i * 45, 90, 40, '', { dash: true }).text(`l${i}`, 170, 126 + i * 45, `frame ${i + 1}`, { fs: 14, at: 'e' })); const c = () => s.text('c', 375, 150, `faults ${faults}`, { tone: 'r', fs: 18 }).text('h', 375, 178, `hits ${run.filter((_, k) => k < seen && run[k].hit).length}`, { tone: 'g', fs: 18 }); let seen = 0; c()
  s.say(1, `The process will use these pages from left to right. RAM has 3 frames. ${['FIFO removes the page that came in first.', 'LRU removes the page that was not used for the longest time.', 'Optimal removes the page that is needed last in the future.'][m]}`)
  run.forEach((f, t) => {
    seen++; if (!f.hit) faults++; c(); s.tone(f.hit ? 'g' : 'r', `r${t}`)
    f.fr.forEach((y, i) => { if (y !== null) s.set(`F${i}`, { t: String(y), dash: false, tone: i === f.i ? f.hit ? 'g' : 'o' : undefined, fs: 20 }) })
    if (!f.hit) s.fly(String(f.x), 'o', `r${t}`, `F${f.i}`)
    const next = f.out === null ? -1 : refs.indexOf(f.out, t + 1)
    s.say(f.hit ? 2 : f.out === null ? 3 : 4, f.hit ? `Page ${f.x} is already in RAM. A hit.` : f.out === null ? `Page ${f.x} is not in RAM. A fault, but there is a free frame.` : `Page ${f.x} is not in RAM. ${f.out} leaves, because it ${['came in first', 'was not used for the longest time', next < 0 ? 'is never needed again' : 'is needed last'][m]}.`)
    s.tone('x', `r${t}`)
  })
  const all = [0, 1, 2].map(k => replace(k).filter(f => !f.hit).length)
  ;['FIFO', 'LRU', 'Optimal'].forEach((n, k) => s.bar(`b${k}`, 40 + k * 140, 262, 110, all[k] / refs.length, `${n}: ${all[k]} faults`, k === m ? 'a' : 'x')); s.say(5, [`FIFO: ${all[0]} faults. It is simple, but it throws out pages that are still popular. With more frames it can even get worse. That is Belady’s anomaly.`, `LRU: ${all[1]} faults. The past is a good guess for the future. Exact LRU is expensive, so real systems use something close, such as the clock algorithm.`, `Optimal: ${all[2]} faults, the best possible. But nobody knows the future, so we only use it to judge the others.`][m])
})

const frag = (m: number) => shots(s => {
  const X = 30, U = 4, y = 90, seg = (id: string, from: number, len: number, t: string, tone?: Tone) => s.box(id, X + from * U, y, len * U, 60, t, { tone, dash: !t, fs: len > 11 ? 14 : 12 })
  if (!m) {
    s.box('all', X, y, 400, 60, '', { cap: 'RAM, 100 MB' }); seg('A', 0, 30, 'A 30', 'a'); seg('B', 30, 20, 'B 20', 'b'); seg('C', 50, 30, 'C 30', 'g'); seg('D', 80, 20, 'D 20', 'o'); s.say(1, 'Each process gets one piece of exactly the size it needs. RAM is full.')
    s.del('B', 'D').say(1, 'B and D finish. Now there are two holes of 20 MB.')
    s.box('E', 130, 215, 140, 45, 'E needs 35', 'r').text('t', 370, 238, '20 + 20 = 40 free', { tone: 'o', fs: 14 }).say(2, 'E needs 35 MB. 40 MB are free, but not in one piece. So E cannot start.')
    s.say(2, 'This is external fragmentation: the free space is outside the processes, cut into small holes.')
    seg('C', 30, 30, 'C 30', 'g'); s.set('t', { t: 'one hole of 40' }).say(3, 'Fix 1, compaction: push everything together. It works, but moving memory is slow.')
    s.del('t').box('E', X + 60 * U, y, 35 * U, 60, 'E 35', { tone: 'o', fs: 14 }).say(3, 'Now E fits. Fix 2 is paging: E can be cut and spread over many holes, so this problem disappears.')
  } else {
    s.box('all', X, y, 400, 60, '', { cap: 'RAM in fixed blocks of 25 MB' }); [0, 1, 2, 3].forEach(i => s.box(`k${i}`, X + i * 100, y, 100, 60, '')); s.say(1, 'Now RAM is cut into equal blocks before anyone comes.')
    s.box('A', X + 3, y + 3, 72, 54, 'A 18', 'a').box('wA', X + 77, y + 3, 20, 54, '7', { tone: 'r', fs: 14 }).say(2, 'A needs 18 MB, but it gets a whole block of 25. 7 MB inside the block are wasted.')
    s.box('B', X + 103, y + 3, 88, 54, 'B 22', 'b').box('wB', X + 193, y + 3, 6, 54, '', 'r').box('C', X + 203, y + 3, 40, 54, 'C 10', { tone: 'g', fs: 13 }).box('wC', X + 245, y + 3, 52, 54, '15', { tone: 'r', fs: 14 }).text('t', 230, 200, 'wasted: 7 + 3 + 15 = 25 MB', { tone: 'r' }).say(2, 'B and C waste space too. Nobody else can use the red parts, because they belong to the block.')
    s.say(2, 'This is internal fragmentation: the lost space is inside what was given out.')
    s.del('A', 'wA', 'B', 'wB', 'C', 'wC', 'k0', 'k1', 'k2', 'k3', 't').box('all', X, y, 400, 60, '', { cap: 'RAM in small pages' }); for (let i = 0; i < 20; i++) s.box(`q${i}`, X + i * 20, y, 20, 60, '', i < 4 ? 'a' : i < 9 ? 'b' : i < 11 ? 'g' : {}); s.box('last', X + 72, y + 2, 7, 56, '', 'r').say(3, 'Use very small blocks: pages. Then only the last page of a process is partly empty, on average half a page.')
  }
})

const thrash = () => shots(s => {
  const cpu = [20, 45, 68, 85, 90, 55, 20], X = (i: number) => 60 + i * 55
  s.text('y', 24, 24, 'CPU use', { at: 's', fs: 14 }).link([45, 215], [440, 215], { id: 'ax' }).text('x', 242, 262, 'processes in memory →', { fs: 14 }).node('d', 'disk', 400, 70, 'Disk', { z: .9 })
  cpu.forEach((v, i) => {
    const bad = i > 4; s.box(`b${i}`, X(i), 213 - v * 1.45, 40, v * 1.45, `${v}%`, { tone: bad ? 'r' : v > 80 ? 'g' : 'b', fs: 13 }).text(`n${i}`, X(i) + 20, 235, String(i + 1), { fs: 14 })
    if (i === 5) s.set('d', { y: 55 }); if (bad) s.tone('o', 'd').fly('in', 'r', 'd', [X(i) + 20, 120]).fly('out', 'o', [X(i) + 20, 120], 'd')
    s.say(i < 3 ? 1 : i < 5 ? 2 : 3, ['One process. It often waits for the disk, and then the CPU has nothing to do. (The bars show the typical shape, not a measurement.)', 'Two processes. When one waits, the other works. CPU use goes up.', 'Three. Better again.', 'Four. RAM is getting full.', 'Five. This is the best point. Each process still has the pages it needs.', 'Six. Now each has too few pages. Every process keeps asking for a page that was just thrown out.', 'Seven. The system only moves pages in and out. The disk is very busy, the CPU does almost nothing. This is thrashing.'][i])
  })
  s.say(4, 'The trap: a simple scheduler sees a lazy CPU and starts even more processes. That makes it worse.')
  s.del('b5', 'b6', 'n5', 'n6').tone('g', 'd').say(5, 'The cure: stop some processes, or add RAM. The OS can also give each process its working set, the pages it used recently, and start no more than fit.')
})

export const tracks = [98, 183, 37, 122, 14, 124, 65, 67], HEAD = 53, LAST = 199
export function seek(m: number) {
  const left = [...tracks], out: number[] = [HEAD]
  if (m === 0) out.push(...left)
  else if (m === 1) while (left.length) { const h = out[out.length - 1], n = left.reduce((b, x) => Math.abs(x - h) < Math.abs(b - h) ? x : b); out.push(n); left.splice(left.indexOf(n), 1) }
  else { const up = left.filter(x => x >= HEAD).sort((a, b) => a - b), down = left.filter(x => x < HEAD).sort((a, b) => a - b); out.push(...up, LAST, ...(m === 2 ? down.reverse() : [0, ...down])) }
  return { out, total: out.slice(1).reduce((t, x, i) => t + Math.abs(x - out[i]), 0) }
}
const diskS = (m: number) => shots(s => {
  const { out, total } = seek(m), X = (v: number) => 25 + v * 2.05, dy = 200 / (out.length - 1), Y = (i: number) => 62 + i * dy; let sum = 0
  s.link([X(0), 40], [X(199), 40], { id: 'rail' }); [0, 199].forEach(v => s.text(`e${v}`, X(v), 20, String(v), { fs: 13, tone: 'x' })); [...tracks].sort((a, b) => a - b).forEach((v, i, a) => s.box(`t${v}`, X(v) - 4, 34, 8, 12, '', 'b').text(`n${v}`, X(v) + (a[i + 1] - v < 6 ? -13 : v - a[i - 1] < 6 ? 13 : 0), 20, String(v), { fs: 12 }))
  s.box('h', X(HEAD) - 6, Y(0) - 6, 12, 12, '', 'o').text('hl', X(HEAD), 82, `head at ${HEAD}`, { fs: 13, tone: 'o' }).say(1, `Eight requests for tracks on a disk with tracks 0 to 199. The head is at ${HEAD}. Moving the head takes most of the time, so the order matters.`); s.del('hl')
  out.slice(1).forEach((v, i) => {
    const d = Math.abs(v - out[i]), real = tracks.includes(v); sum += d; s.link([X(out[i]), Y(i)], [X(v), Y(i + 1)], { id: `l${i}`, tone: d > 80 ? 'r' : 'a' }).set('h', { x: X(v) - 6, y: Y(i + 1) - 6 }); if (real) s.tone('g', `t${v}`)
    s.text('sum', 230, 292, `moved ${sum}`, { fs: 17, tone: 'a' })
    const why = !real ? v === LAST ? 'It goes on to the end of the disk.' : 'It jumps back to 0 without serving anyone.' : m === 0 ? 'It is next in the list.' : m === 1 ? 'It is the closest one now.' : m === 2 ? v > HEAD ? 'It is on the way up.' : 'It is on the way back.' : v > HEAD ? 'It is on the way up.' : 'It goes up again from 0.'
    if (m === 0 || i < 4 || !real || i > out.length - 4) s.say(real ? 2 : 3, `${out[i]} → ${v}, ${d} tracks. ${why}`)
  })
  const all = [0, 1, 2, 3].map(k => seek(k).total)
  s.del('sum');['FCFS', 'SSTF', 'SCAN', 'C-SCAN'].forEach((n, k) => s.bar(`b${k}`, 22 + k * 107, 277, 95, all[k] / 640, `${n}: ${all[k]}`, k === m ? 'a' : 'x')); s.say(4, [`FCFS moves ${total} tracks. It is fair, but the head runs from side to side.`, `SSTF moves only ${total} tracks. But a far request can wait forever if near ones keep coming.`, `SCAN moves ${total} tracks. Like a lift, it goes to one end and then back. Nobody starves.`, `C-SCAN moves ${total} tracks. It serves only on the way up, so waiting times are more equal. On an SSD there is no head, so this matters for hard disks only.`][m])
})

export const systems: Omit<LearnQ, 'id'>[] = [
{ slug: 'process-vs-thread', name: 'Process and thread', level: 'Easy', ask1: 1, group: 'process', scene: procThread,
  ask: 'What is the difference between a process and a thread?',
  phrase: 'A house, and the people living in it', picture: 'Two houses have separate kitchens. People in one house share the kitchen, but each has a bed. A fire in one house does not burn the other.',
  steps: ['A process owns memory', 'Threads do the work, each with a stack and registers', 'Threads share the heap', 'Processes are kept apart', 'What happens in a crash'],
  table: [['', 'Process', 'Thread'], ['Memory', 'Own address space', 'Shared inside the process'], ['Own things', 'Code, data, heap, files', 'Stack, registers, program counter'], ['Create and switch', 'Slower', 'Faster'], ['Talking', 'Needs IPC', 'Just use shared variables'], ['Crash', 'Others are safe', 'Usually kills the whole process']],
  trap: 'Threads do not share everything. Each one has its own stack, registers and program counter.',
  say: 'A process is a running program with its own address space. A thread is a unit of execution inside a process. Threads of one process share code, data, heap and open files, but each has its own stack, registers and program counter. Creating and switching threads is cheaper, and they talk through shared memory. The price is that they need locks, and one bad thread can crash the whole process.',
  follow: [['Why does Chrome use many processes?', 'If one tab crashes or is attacked, the others are safe. It pays for this with more memory.'], ['Is multithreading always faster?', 'No. On one core, threads that only calculate gain nothing and pay for switching. They help when threads wait for I/O, or when there are more cores.']],
  quiz: [['What does each thread have for itself?', 'Stack', 'Heap', 'Code', 'Open files'], ['One thread of a process crashes. What usually happens?', 'The whole process ends', 'Only that thread ends', 'The computer restarts', 'Another process takes over']] },
{ slug: 'process-states', name: 'Process states', level: 'Easy', ask1: 1, group: 'process', scene: states,
  ask: 'Draw the life of a process from start to end.',
  phrase: 'New, ready, running, waiting, done', picture: 'At a doctor: you register, sit in the waiting room, go in, get sent for a blood test, come back to the waiting room, and go home.',
  steps: ['New: being created', 'Ready: waits for the CPU', 'Running: on the CPU', 'Waiting: needs I/O or an event', 'Terminated: finished'],
  table: [['From', 'To', 'Why'], ['Ready', 'Running', 'The scheduler picks it'], ['Running', 'Ready', 'Time slice over, or a more important process came'], ['Running', 'Waiting', 'It asked for I/O or a lock'], ['Waiting', 'Ready', 'The I/O is done']],
  trap: 'There is no arrow from waiting to running. After I/O a process always goes to ready first.',
  say: 'A new process is admitted to the ready queue. The scheduler dispatches it to running. If its time slice ends, it goes back to ready. If it asks for I/O, it goes to waiting, and when the I/O is done, it returns to ready. When it finishes, it is terminated and the OS frees its resources.',
  follow: [['What is a PCB?', 'The process control block, a record for each process: ID, state, program counter, registers, memory information and open files.'], ['What are the suspended states?', 'When RAM is short, the OS can move a ready or waiting process to the disk. Then it is suspended until it is brought back.']],
  quiz: [['The disk has delivered the data. The process goes from waiting to ...', 'Ready', 'Running', 'New', 'Terminated'], ['Which state means “I only need the CPU”?', 'Ready', 'Waiting', 'New', 'Terminated']] },
{ slug: 'context-switch', name: 'Context switch', level: 'Medium', ask1: 1, group: 'process', scene: switching,
  ask: 'What happens when the CPU changes from one process to another?',
  phrase: 'Bookmark, close, open, go on', picture: 'You study two books. Before you change, you put a bookmark in the first. Changing takes time in which you learn nothing.',
  steps: ['A timer or an event stops P1', 'Save its registers in its PCB', 'Change the memory map', 'Load the registers of P2', 'P2 goes on where it stopped'],
  trap: 'The biggest cost is often not the copy of registers, but the cold cache and TLB afterwards.',
  say: 'A context switch happens on a timer interrupt, on I/O, or when a more important process arrives. The kernel saves the registers and the program counter in the PCB of the old process, picks the next one, switches the address space, and loads its registers. This time is pure overhead, usually a few microseconds, plus cache and TLB misses afterwards.',
  follow: [['Why is a thread switch cheaper?', 'Threads of one process share the address space, so the memory map and the TLB can stay.'], ['Is a system call a context switch?', 'No. The CPU goes into kernel mode, but it is still the same process. A switch can follow if the call must wait.']],
  quiz: [['Where are the registers saved?', 'In the PCB', 'On the disk', 'In the ready queue', 'In the heap'], ['What useful work do programs do during the switch?', 'None', 'Half of it', 'All of it', 'Only I/O']] },
{ slug: 'system-call-user-kernel-mode', name: 'User mode, kernel mode, system call', level: 'Easy', ask1: 2, group: 'process', scene: syscall,
  ask: 'Why can a program not read the disk directly, and what is a system call?',
  phrase: 'Ask at the counter, do not go behind it', picture: 'In a bank you cannot walk into the vault. You fill in a form, the clerk checks it and brings the money.',
  steps: ['An app has no direct access', 'It calls a library function', 'A trap switches to kernel mode', 'The kernel checks and does the work', 'Back to user mode with the result'],
  trap: 'printf() is not a system call. It is a library function that calls write() inside.',
  say: 'The CPU has two modes. Apps run in user mode with limited rights, and the kernel runs in kernel mode with full access. When an app needs the disk, the network or a new process, it makes a system call. A trap instruction switches to kernel mode, the kernel checks the arguments, does the work, and returns to user mode. This protects the system and separates processes.',
  follow: [['Name a few system calls.', 'fork, exec, wait, open, read, write, close, mmap and kill on Linux.'], ['What is the difference between a trap and an interrupt?', 'A trap comes from the running program, such as a system call or division by zero. An interrupt comes from outside, such as the keyboard or the timer.']],
  quiz: [['Who may talk to the disk directly?', 'The kernel', 'Any app', 'The C library', 'The browser'], ['Which one is a system call?', 'read()', 'printf()', 'strlen()', 'sort()']] },
{ slug: 'zombie-and-orphan-process', name: 'Zombie and orphan process', level: 'Medium', ask1: 2, group: 'process', scene: forks, modes: ['Zombie', 'Orphan'],
  ask: 'What is a zombie process, what is an orphan, and which one is a problem?',
  phrase: 'Zombie: dead but still on the list. Orphan: alive without a parent', picture: 'Zombie: someone left the company, but nobody removed the name from the payroll. Orphan: the manager left, so another one takes over the team.',
  steps: ['A parent runs', 'fork() makes a child', 'One of them ends first', 'What the OS keeps or changes', 'wait() cleans up'],
  table: [['', 'Zombie', 'Orphan'], ['Child is', 'Finished', 'Still running'], ['Parent is', 'Running, did not call wait()', 'Finished'], ['Uses', 'One line in the process table', 'Normal memory and CPU'], ['Fix', 'Parent calls wait(), or the parent ends', 'Nothing to do, init adopts it']],
  code: ['How fork() is used in C', 'pid_t pid = fork();\n\nif (pid == 0) {\n    printf("child\\n");      // fork() gave 0\n    exit(0);\n}\n// parent: pid is the ID of the child\nint status;\nwait(&status);              // no zombie is left behind'],
  trap: 'kill -9 does not remove a zombie. It is already dead. You must fix or stop its parent.',
  say: 'A zombie has finished, but its entry stays in the process table because the parent has not read its exit status with wait(). Many zombies can use up all process IDs. An orphan is still running, but its parent has ended. It is adopted by init, which later calls wait() for it, so it is harmless.',
  follow: [['How many processes are there after calling fork() three times in a row?', '8. Each call doubles the number, so it is 2³ including the first one, which means 7 new processes.'], ['fork() or exec()?', 'fork() copies the current process. exec() replaces the program inside a process with another one. A shell does both to start a command.']],
  quiz: [['How do you prevent zombies?', 'The parent calls wait()', 'Use kill -9', 'Add RAM', 'Call fork() twice'], ['Three fork() calls in a row. How many processes in total?', '8', '3', '4', '6']] },
{ slug: 'inter-process-communication', name: 'Inter-process communication (IPC)', level: 'Medium', ask1: 2, group: 'process', scene: ipc, modes: ['Shared memory', 'Message passing'],
  ask: 'How can two processes exchange data?',
  phrase: 'A shared whiteboard, or letters through the office', picture: 'Two flats can share one notice board in the hall, or send letters through the guard.',
  steps: ['Memory is separate', 'The OS sets up a connection', 'One writes, the other reads', 'What you must take care of'],
  table: [['', 'Shared memory', 'Message passing'], ['Speed', 'Fastest', 'Slower, data is copied'], ['Kernel', 'Only for the setup', 'For every message'], ['Locks', 'You must add them', 'The kernel handles it'], ['Other machine', 'No', 'Yes, with sockets'], ['Examples', 'shmget, mmap', 'Pipe, message queue, socket']],
  trap: 'Shared memory gives no protection by itself. Mention a semaphore or a mutex.',
  say: 'Processes have separate memory, so they need help from the OS. With shared memory, both map the same region. It is the fastest way, but they must synchronise with semaphores. With message passing, such as pipes, message queues or sockets, the kernel copies each message. It is slower but simpler, and sockets also work between machines.',
  follow: [['What is the difference between a pipe and a named pipe?', 'A normal pipe works between related processes, such as parent and child. A named pipe has a name in the file system, so any process can open it.'], ['Which one do microservices use?', 'Sockets, because the processes are on different machines.']],
  quiz: [['Which way is the fastest?', 'Shared memory', 'Pipe', 'Socket', 'A file'], ['Two machines must talk. What do you use?', 'Socket', 'Shared memory', 'Normal pipe', 'Semaphore']] },
{ slug: 'cpu-scheduling', name: 'CPU scheduling', level: 'Medium', ask1: 1, group: 'cpu', scene: schedule, modes: ['FCFS', 'SJF', 'Round robin', 'Priority'],
  ask: 'Four processes want one CPU. Compare the scheduling algorithms and find the average waiting time.',
  phrase: 'First, shortest, everyone in turn, or most important', picture: 'One billing counter. You can serve in order, serve small baskets first, bill two items for each in turn, or let senior citizens go first.',
  steps: ['Know the rule', 'Fill the timeline', 'Find the waiting time of each process', 'Compare the average'],
  table: [['Algorithm', 'Good', 'Bad'], ['FCFS', 'Very simple', 'Convoy effect: short jobs wait behind a long one'], ['SJF', 'Lowest average wait', 'Long jobs may starve, length must be guessed'], ['SRTF', 'SJF that can interrupt', 'More switches, same starvation'], ['Round robin', 'Fair, quick first answer', 'Many switches if the slice is too small'], ['Priority', 'Important work first', 'Starvation, solved by aging']],
  trap: 'Waiting time = finish − arrival − burst. Many people forget to subtract the arrival time.',
  say: 'FCFS runs in order of arrival and suffers from the convoy effect. SJF gives the lowest average waiting time, but it must guess the length and long jobs can starve. Round robin gives each process a time slice, so it is fair and good for interactive systems. Priority scheduling runs the most important first and needs aging against starvation. Real systems mix these ideas in multilevel feedback queues.',
  follow: [['How do you choose the time slice?', 'Too small means too many switches. Too large turns round robin into FCFS. A common rule: about 80% of the bursts should be shorter than the slice.'], ['Preemptive or non-preemptive?', 'Preemptive means the OS can take the CPU away. Round robin and SRTF are preemptive. FCFS is not.']],
  quiz: [['Which one gives the lowest average waiting time?', 'SJF', 'FCFS', 'Round robin', 'Random'], ['Finish 11, arrival 1, burst 3. Waiting time?', '7', '8', '10', '11']] },
{ slug: 'race-condition', name: 'Race condition and critical section', level: 'Medium', ask1: 1, group: 'sync', scene: race, modes: ['Without a lock', 'With a lock'],
  ask: 'Two threads add to the same variable, and the result is wrong. Why, and how do you fix it?',
  phrase: 'Read, add, write is three steps, not one', picture: 'Two people update the same line in a notebook. Both read 100, both write 150, and one deposit is gone.',
  steps: ['Two threads share one value', 'Both read the old value', 'Both write, and one update is lost', 'The result depends on luck', 'A lock lets one thread in at a time'],
  code: ['The fix in C++', 'int balance = 100;\nmutex m;\n\nvoid deposit(int x) {\n    lock_guard<mutex> guard(m);   // locks here, unlocks at the }\n    balance += x;                 // critical section\n}'],
  trap: 'volatile does not make it safe. You need a mutex or an atomic variable.',
  say: 'A race condition means that the result depends on the timing of threads. balance += 50 is really read, add and write, so two threads can read the same old value and one update is lost. The code that touches shared data is the critical section. I protect it with a mutex, so only one thread is inside. For a simple counter an atomic is enough.',
  follow: [['What must a solution for the critical section guarantee?', 'Mutual exclusion: one at a time. Progress: if it is free, someone may enter. Bounded waiting: nobody waits forever.'], ['Can a race happen on one core?', 'Yes. The OS can switch threads between the read and the write.']],
  quiz: [['How many steps does x += 1 have for the CPU?', 'Three: read, add, write', 'One', 'Two', 'None'], ['What is a critical section?', 'Code that touches shared data', 'Code that crashes', 'The kernel', 'The slowest function']] },
{ slug: 'mutex-vs-semaphore', name: 'Mutex and semaphore', level: 'Medium', ask1: 1, group: 'sync', scene: mutexSem, modes: ['Mutex', 'Semaphore'],
  ask: 'What is the difference between a mutex and a semaphore?',
  phrase: 'One key with an owner, or a counter at the gate', picture: 'A mutex is the key of a train toilet. A semaphore is the display “3 places free” at a parking lot.',
  steps: ['What it is', 'Going in, and waiting', 'Who may release it', 'The next one goes in'],
  table: [['', 'Mutex', 'Semaphore'], ['Idea', 'Lock', 'Counter'], ['How many inside', '1', 'N'], ['Owner', 'Yes, only the owner unlocks', 'No, anyone can signal'], ['Operations', 'lock, unlock', 'wait (P), signal (V)'], ['Used for', 'Protecting data', 'Counting things, or waking someone']],
  trap: 'A binary semaphore is not the same as a mutex. It has no owner.',
  say: 'A mutex is a lock with an owner. One thread locks it, and the same thread must unlock it. It protects a critical section. A semaphore is a counter. wait() decreases it and blocks at zero, signal() increases it, and any thread can call signal. I use a counting semaphore to limit access to N equal resources, and to let one thread tell another that something happened.',
  follow: [['What is a spinlock?', 'A lock where the waiting thread runs in a loop and does not sleep. Good for very short waits on several cores, bad for long ones.'], ['What is priority inversion?', 'A low priority thread holds a lock that a high priority thread needs, and a middle one keeps the low one from running. Priority inheritance solves it.']],
  quiz: [['Who may unlock a mutex?', 'The thread that locked it', 'Any thread', 'Only the kernel', 'The next thread in line'], ['You have 10 database connections. What do you use?', 'A counting semaphore with 10', 'One mutex', 'A spinlock', 'A pipe']] },
{ slug: 'producer-consumer', name: 'Producer and consumer', level: 'Medium', ask1: 1, group: 'sync', scene: producer,
  ask: 'One thread makes items, another uses them, and the buffer has a fixed size. How do they work together?',
  phrase: 'No space? Cook sleeps. No food? Guest sleeps', picture: 'A kitchen counter with room for three plates between the cook and the guest.',
  steps: ['Two counters: empty and full', 'Producer: wait(empty), add, signal(full)', 'Consumer: wait(full), take, signal(empty)', 'When full, the producer sleeps', 'A mutex protects the buffer'],
  code: ['With semaphores', 'semaphore empty = N, full = 0;\nmutex m;\n\nproducer:                 consumer:\n    wait(empty)               wait(full)\n    lock(m)                   lock(m)\n    put(item)                 item = take()\n    unlock(m)                 unlock(m)\n    signal(full)              signal(empty)'],
  trap: 'If you lock the mutex first and then wait(empty), you sleep with the key in your hand. The consumer can never enter. That is a deadlock.',
  say: 'I use two counting semaphores and one mutex. empty starts at the buffer size and full starts at zero. The producer waits on empty, locks, adds, unlocks and signals full. The consumer waits on full, locks, takes, unlocks and signals empty. So the producer sleeps when the buffer is full, and the consumer sleeps when it is empty. The wait must come before the lock.',
  follow: [['How do you do it in C++ without semaphores?', 'With a mutex and a condition_variable. Wait with a condition, such as “buffer is not full”, because a thread can wake up without a reason.'], ['Where do you see this in real life?', 'Message queues such as Kafka, print spoolers, and thread pools.']],
  quiz: [['What is the first value of full?', '0', 'N', '1', '−1'], ['What must the producer do first?', 'wait(empty)', 'lock(m)', 'signal(full)', 'put(item)']] },
{ slug: 'deadlock', name: 'Deadlock and its four conditions', level: 'Medium', ask1: 1, group: 'sync', scene: deadlock,
  ask: 'What is a deadlock? Name the four conditions and a way to prevent it.',
  phrase: 'I have yours, you have mine, nobody lets go', picture: 'Two cars meet on a one-lane bridge. Each waits for the other to go back.',
  steps: ['Each thread takes one lock', 'Each wants the lock of the other, and keeps its own', 'The arrows make a circle: deadlock', 'Take locks in a fixed order to break the circle'],
  table: [['Condition', 'Meaning', 'How to break it'], ['Mutual exclusion', 'One at a time', 'Share if possible, for example read only'], ['Hold and wait', 'Keep one, ask for more', 'Take all at once'], ['No preemption', 'Cannot be taken away', 'Give up your lock if you cannot get the next'], ['Circular wait', 'A circle of waiting', 'Fixed order of locks']],
  trap: 'All four conditions must be true at the same time. Break one, and there is no deadlock.',
  say: 'A deadlock is when processes wait for each other in a circle, and none can go on. It needs four conditions at once: mutual exclusion, hold and wait, no preemption and circular wait. In code I prevent it with a fixed lock order, or with try-lock and a timeout. An OS can also avoid it with the Banker’s algorithm, or detect it and stop a process. Most systems simply ignore it because it is rare.',
  follow: [['Deadlock or starvation?', 'In a deadlock nobody in the group moves. In starvation others move, but one unlucky process never gets its turn.'], ['What is a livelock?', 'Both keep reacting to each other but make no progress, like two people in a corridor who step to the same side again and again.']],
  quiz: [['Which condition does a fixed lock order break?', 'Circular wait', 'Mutual exclusion', 'No preemption', 'None'], ['How many of the four conditions are needed for a deadlock?', 'All four', 'Any one', 'Any two', 'Three']] },
{ slug: 'bankers-algorithm', name: 'Banker’s algorithm', level: 'Hard', ask1: 2, group: 'sync', scene: banker,
  ask: 'Five processes share three kinds of resources. Is the system in a safe state?',
  phrase: 'Lend only if everyone can still finish', picture: 'A careful banker gives a loan only if there is still some order in which all customers can finish and pay back.',
  steps: ['Need = maximum − has', 'Skip a process that needs more than what is free', 'Let one that fits finish, and take back what it had', 'If all can finish, the state is safe'],
  trap: 'Unsafe does not mean deadlock. It means that a deadlock is possible.',
  say: 'The Banker’s algorithm avoids deadlock. Each process tells its maximum need in advance. I calculate need as maximum minus allocation. Then I look for a process whose need fits into the available resources, assume that it finishes, and add its allocation back. If all can finish in some order, the state is safe. A request is granted only if the new state is safe.',
  follow: [['Why do normal systems not use it?', 'Processes do not know their maximum need in advance, their number changes, and the check for every request costs time.'], ['What is the time complexity?', 'O(m × n²) for n processes and m resource types.']],
  quiz: [['How do you get “need”?', 'Maximum − allocation', 'Allocation − available', 'Available + maximum', 'Allocation + maximum'], ['The state is unsafe. What is true?', 'A deadlock is possible', 'There is a deadlock now', 'The CPU is broken', 'All processes are done']] },
{ slug: 'paging', name: 'Paging', level: 'Medium', ask1: 1, group: 'memory', scene: paging,
  ask: 'How does a logical address become a real address in RAM?',
  phrase: 'Same page number? No. Same place in the page? Yes', picture: 'Chapters of a book are stored in different lockers. A list tells you the locker, and the line number inside the chapter stays the same.',
  steps: ['Cut memory into pages and frames', 'Split the address into page and offset', 'Find the frame in the page table', 'Frame × size + offset', 'The TLB makes it fast'],
  table: [['', 'Paging', 'Segmentation'], ['Pieces', 'Equal size', 'Different size: code, stack, heap'], ['Made for', 'The hardware', 'The programmer’s view'], ['Waste', 'Internal, in the last page', 'External, holes between segments']],
  trap: 'The offset does not change. Only the page number is replaced by a frame number.',
  say: 'Paging divides logical memory into pages and RAM into frames of the same size, usually 4 KB. The CPU splits an address into page number and offset. The page table gives the frame number, and the physical address is frame times page size plus offset. The TLB caches recent translations. Paging removes external fragmentation, but the last page can waste some space.',
  follow: [['32-bit address, 4 KB pages. How many pages?', '4 KB is 2¹², so 12 bits are the offset. 20 bits are left, which is 2²⁰, about 10 lakh pages.'], ['Why multilevel page tables?', 'One flat table for each process is big, and most of it is empty. With levels, only the used parts must exist.']],
  quiz: [['Page size 4, address 9. Page and offset?', 'Page 2, offset 1', 'Page 1, offset 5', 'Page 4, offset 1', 'Page 2, offset 0'], ['What does the TLB store?', 'Recent page to frame translations', 'Whole pages', 'Processes', 'Disk blocks']] },
{ slug: 'virtual-memory-page-fault', name: 'Virtual memory and page fault', level: 'Medium', ask1: 1, group: 'memory', scene: fault,
  ask: 'How can a program be bigger than RAM, and what happens on a page fault?',
  phrase: 'Bring it only when you need it', picture: 'Your desk is small, so most books stay on the shelf. When you need one, you get up and bring it.',
  steps: ['Only some pages are in RAM', 'Touching a missing page raises a fault', 'The OS finds the page and a free frame', 'The page is loaded from the disk', 'The table is updated and the instruction runs again'],
  trap: 'A page fault is not a crash. A segmentation fault is: there the address was not allowed at all.',
  say: 'Virtual memory gives each process its own large address space, while only the pages in use are in RAM. This is demand paging. If the CPU touches a page that is not present, a page fault traps into the OS. It checks the address, finds a free frame or removes a page, reads the page from disk, updates the page table and restarts the instruction. So programs can be larger than RAM, and more of them can run.',
  follow: [['What is a dirty page?', 'A page that was changed in RAM. It must be written to disk before it is removed. A clean page can just be dropped.'], ['What is copy-on-write?', 'After fork(), parent and child share the same pages. A page is copied only when one of them writes to it.']],
  quiz: [['What happens after the page is loaded?', 'The same instruction runs again', 'The process starts from the beginning', 'The process ends', 'The next instruction runs'], ['What is demand paging?', 'Load a page only when it is used', 'Load all pages at the start', 'Ask the user for memory', 'Print pages']] },
{ slug: 'page-replacement', name: 'Page replacement (FIFO, LRU, Optimal)', level: 'Medium', ask1: 1, group: 'memory', scene: pages, modes: ['FIFO', 'LRU', 'Optimal'],
  ask: 'RAM has 3 frames and is full. Which page should leave? Count the page faults for each algorithm.',
  phrase: 'Oldest, longest unused, or needed last', picture: 'Your phone is full of apps. Delete the first one you installed, the one you have not opened for months, or the one you will not need?',
  steps: ['Know the rule', 'In RAM already: a hit', 'Not in RAM, frame free: load it', 'Not in RAM, no frame free: remove one', 'Count the faults'],
  table: [['Algorithm', 'Removes', 'Remark'], ['FIFO', 'The page that came first', 'Belady’s anomaly possible'], ['LRU', 'The page unused for the longest time', 'Good, but needs extra work'], ['Optimal', 'The page needed last in the future', 'Best, but only in theory']],
  trap: 'The first loads into empty frames are also page faults. Do not forget to count them.',
  say: 'FIFO removes the oldest page. It is simple, but can remove a popular page, and more frames can even give more faults, which is Belady’s anomaly. LRU removes the page that was not used for the longest time, and is close to the best in practice. Optimal removes the page that is needed furthest in the future. It needs the future, so it is only a yardstick.',
  follow: [['How do you build LRU in code?', 'With a hash map and a doubly linked list. Both get and put take O(1). This is a very common coding question.'], ['Which algorithms never show Belady’s anomaly?', 'LRU and Optimal. With more frames they always keep at least the same pages.']],
  quiz: [['Which one can have Belady’s anomaly?', 'FIFO', 'LRU', 'Optimal', 'All of them'], ['Why is Optimal not used in real systems?', 'It needs to know the future', 'It uses too much disk', 'It is slower than FIFO on every input', 'It has no rule']] },
{ slug: 'fragmentation', name: 'Internal and external fragmentation', level: 'Easy', ask1: 2, group: 'memory', scene: frag, modes: ['External', 'Internal'],
  ask: 'There is enough free memory, but a process still cannot start. Why?',
  phrase: 'Holes between the boxes, or air inside the boxes', picture: 'External: four free seats in the cinema, but not next to each other. Internal: one person sits on a sofa for three.',
  steps: ['Give out memory', 'See where space is lost', 'Fix it'],
  table: [['', 'Internal', 'External'], ['Where', 'Inside a given block', 'Between the blocks'], ['Comes from', 'Fixed sizes, paging', 'Changing sizes, segmentation'], ['Fix', 'Smaller blocks', 'Compaction or paging']],
  trap: 'Paging removes external fragmentation, but not internal. The last page is usually not full.',
  say: 'External fragmentation means that enough memory is free in total, but it is split into small holes, so a large request fails. It comes from variable sizes, and compaction or paging fixes it. Internal fragmentation means that a process gets a fixed block larger than it needs, and the rest inside is wasted. Paging has this only in the last page.',
  follow: [['First fit, best fit or worst fit?', 'First fit takes the first hole that is large enough, best fit the smallest one, worst fit the largest. First fit is fast and usually good enough.'], ['Page size 4 KB, process 10 KB. How much is wasted?', 'It needs 3 pages, which is 12 KB, so 2 KB are wasted.']],
  quiz: [['Paging suffers from which one?', 'Internal', 'External', 'Both a lot', 'Neither'], ['What does compaction do?', 'Joins the holes by moving processes', 'Makes files smaller', 'Removes processes', 'Adds RAM']] },
{ slug: 'thrashing', name: 'Thrashing', level: 'Medium', ask1: 2, group: 'memory', scene: thrash,
  ask: 'The CPU is almost idle, but the computer is very slow and the disk is busy. What is going on?',
  phrase: 'So busy fetching that no work gets done', picture: 'You cook four dishes on one small table, and spend all your time moving pots instead of cooking.',
  steps: ['More processes use the CPU better', 'RAM fills up', 'Too few pages each: constant page faults', 'Starting more makes it worse', 'Run fewer, or give each its working set'],
  trap: 'Low CPU use does not always mean “start more programs”. Look at the page fault rate first.',
  say: 'Thrashing means that the system spends more time moving pages than running programs. It happens when there are too many processes, and each has fewer frames than its working set. Page faults go up and CPU use falls. The OS may then add even more processes and make it worse. The cure is to reduce the number of processes, use the working set model or page fault frequency, or add RAM.',
  follow: [['What is the working set?', 'The set of pages that a process used in the last short time. If it fits in RAM, there are few faults.'], ['What is locality?', 'Programs use the same or nearby addresses for a while, for example in a loop. This is why caches and paging work at all.']],
  quiz: [['What goes up during thrashing?', 'Page faults', 'CPU use', 'Free RAM', 'Useful work'], ['What helps?', 'Run fewer processes', 'Start more processes', 'Make pages of 1 byte', 'Turn off the disk cache']] },
{ slug: 'disk-scheduling', name: 'Disk scheduling', level: 'Medium', ask1: 3, group: 'memory', scene: diskS, modes: ['FCFS', 'SSTF', 'SCAN', 'C-SCAN'],
  ask: 'The disk head is at track 53. In which order should it serve 98, 183, 37, 122, 14, 124, 65, 67?',
  phrase: 'In order, the nearest, or like a lift', picture: 'A lift does not run to each floor in the order of the buttons. It goes up, stops on the way, and comes down.',
  steps: ['The head starts at one track', 'Move to the next request', 'Go to the end of the disk', 'Compare the total movement'],
  trap: 'Ask which way the head is moving. SCAN gives a different total for each direction. Here it moves up.',
  say: 'Moving the head is the slow part of a hard disk, so we want little movement. FCFS is fair but moves a lot. SSTF takes the nearest request, but far ones can starve. SCAN moves like a lift to one end and back. C-SCAN serves only in one direction and jumps back, so waiting times are more equal. LOOK and C-LOOK turn at the last request instead of at the end of the disk.',
  follow: [['Does this matter for an SSD?', 'Hardly. An SSD has no moving head. Systems there use simple schedulers.'], ['What is the difference between SCAN and LOOK?', 'SCAN goes to the last track of the disk. LOOK turns at the last request, so it saves the way to the end.']],
  quiz: [['Which one can starve a far request?', 'SSTF', 'FCFS', 'SCAN', 'C-SCAN'], ['Which one works like a lift?', 'SCAN', 'FCFS', 'SSTF', 'LRU']] },
]
