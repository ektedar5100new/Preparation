import { boot, bootSteps, systems } from './os.ts'
import { basics, growth, growthSteps } from './sd-basics.ts'
import { cases } from './sd-cases.ts'
import type { Shot } from './scene.ts'
import type { Group, LearnQ } from './types.ts'

export type { Group, LearnQ } from './types.ts'

export interface Section {
  key: 'sd' | 'os'; name: string; short: string; lead: string; open: { title: string; end: string; scene: () => Shot[]; steps: string[] }
  groups: Group[]; questions: LearnQ[]
  /** Short questions and answers for the last evening before the interview. */
  theory: [string, string][]
}

export const sections: Record<'sd' | 'os', Section> = {
  sd: {
    key: 'sd', name: 'System Design', short: 'System Design', lead: 'The building blocks first, then the case studies that Indian companies like to ask.',
    open: { title: 'Watch one small app grow to 1 crore users', end: 'Grow one step at a time', scene: growth, steps: growthSteps },
    groups: [
      { id: 'blocks', name: 'Building blocks', color: 'blue', clue: 'Small parts that appear in every design', toon: 301 },
      { id: 'data', name: 'Data at scale', color: 'green', clue: 'Copy it, cut it, and know what you give up', toon: 302 },
      { id: 'talk', name: 'How services talk', color: 'orange', clue: 'Call and wait, or drop a note', toon: 303 },
      { id: 'cases', name: 'Case studies', color: 'pink', clue: 'Needs, numbers, API, data, picture, problems', toon: 304 },
    ],
    questions: [...basics, ...cases].map((q, i) => ({ ...q, id: 2001 + i })),
    theory: [
      ['What is the difference between latency and throughput?', 'Latency is the time for one request. Throughput is how many requests are done per second. A wider road raises throughput, a shorter road lowers latency.'],
      ['What does 99.9% availability mean?', 'About 8 hours 45 minutes of downtime in a year. 99.99% is about 53 minutes. Each extra nine costs much more.'],
      ['High level or low level design?', 'High level design shows the big parts: servers, databases, queues. Low level design shows classes, methods and patterns, such as a parking lot.'],
      ['What is an API gateway?', 'One front door for many services. It checks logins, limits traffic, and sends each request to the right service.'],
      ['REST or gRPC?', 'REST uses HTTP and usually JSON. It is easy to read and good for public APIs. gRPC uses a small binary format and is faster between your own services.'],
      ['What does idempotent mean?', 'Doing it twice has the same effect as doing it once. GET, PUT and DELETE are meant to be idempotent, POST is not, so payments need an idempotency key.'],
      ['What is a database index?', 'A sorted helper structure, usually a B+ tree, that finds rows without reading the whole table. Reads get faster, writes a little slower.'],
      ['What is a reverse proxy?', 'A server in front of your servers. It can end TLS, cache, compress and spread load. Nginx is the usual example. A forward proxy stands in front of the users.'],
      ['Session or JWT?', 'With a session the server remembers you. A JWT carries your data signed inside the token, so any server can check it, but you cannot easily cancel it before it expires.'],
      ['What is a circuit breaker?', 'If a service keeps failing, stop calling it for a while and answer with a fallback. That way one sick service does not pull down the others.'],
    ],
  },
  os: {
    key: 'os', name: 'Operating Systems', short: 'OS', lead: 'The topics that campus placements and technical rounds in India come back to. Watch each one happen inside the computer.',
    open: { title: 'What happens when you tap an app', end: 'Load, queue, run, wait', scene: boot, steps: bootSteps },
    groups: [
      { id: 'process', name: 'Processes and threads', color: 'purple', clue: 'Who is running, and what does it own?', toon: 305 },
      { id: 'cpu', name: 'CPU scheduling', color: 'orange', clue: 'Who gets the CPU next?', toon: 306 },
      { id: 'sync', name: 'Locks and deadlock', color: 'pink', clue: 'One at a time, and never in a circle', toon: 307 },
      { id: 'memory', name: 'Memory and disk', color: 'teal', clue: 'Cut it into pages and keep the useful ones', toon: 308 },
    ],
    questions: systems.map((q, i) => ({ ...q, id: 3001 + i })),
    theory: [
      ['What does an operating system do?', 'It shares the hardware between programs: CPU, memory, files and devices. It also protects programs from each other.'],
      ['Multiprogramming, multitasking or multiprocessing?', 'Multiprogramming keeps several programs in memory. Multitasking switches between them quickly. Multiprocessing uses more than one CPU at the same time.'],
      ['What is starvation, and what is aging?', 'Starvation: a process never gets its turn. Aging: its priority rises the longer it waits, so it gets a turn in the end.'],
      ['What is Belady’s anomaly?', 'With FIFO, giving a process more frames can cause more page faults. LRU and Optimal do not have this problem.'],
      ['Monolithic kernel or microkernel?', 'A monolithic kernel, such as Linux, keeps drivers and file systems inside. It is fast. A microkernel keeps only the minimum inside. It is easier to protect, but parts must send messages.'],
      ['What is the difference between a stack and a heap?', 'The stack holds function calls and local variables, and grows and shrinks by itself. The heap holds what you create with new or malloc, until you free it.'],
      ['What is a segmentation fault?', 'The program touched memory that it may not use, for example through a null pointer. The OS stops it.'],
      ['What is spooling?', 'Slow devices get a queue on the disk. You can send five print jobs, and the printer takes them one by one.'],
      ['Hard link or soft link?', 'A hard link is a second name for the same file, and works even if the first name is deleted. A soft link is a small file with a path inside, and breaks if the target is deleted.'],
      ['What happens when a computer boots?', 'The firmware (BIOS or UEFI) tests the hardware and starts the boot loader. That loads the kernel, and the kernel starts the first process, init or systemd.'],
    ],
  },
}

export const learnQuestions = [...sections.sd.questions, ...sections.os.questions]
export const sectionOf = (q: { id: number }) => q.id > 3000 ? sections.os : sections.sd
export const learnBySlug = Object.fromEntries(learnQuestions.map(q => [`${sectionOf(q).key}-${q.slug}`, q]))
export const groupOf = (q: LearnQ) => sectionOf(q).groups.find(g => g.id === q.group)!
export const learnMatches = (q: LearnQ, s: string) => { const x = s.trim().toLowerCase(), sec = sectionOf(q); return !x || [sec.name, sec.short, q.name, q.phrase, q.ask, groupOf(q).name, ...(q.modes ?? [])].join(' ').toLowerCase().includes(x) }
