import { part1 } from './p01-23.ts'
import { part2 } from './p24-48.ts'
import { part3 } from './p49-75.ts'
import { topics } from './topics.ts'
import { families, sorts } from '../sort/algos.ts'
import type { Problem } from './types.ts'

export type { Problem } from './types.ts'
export { topics } from './topics.ts'
export { families, sorts } from '../sort/algos.ts'

export const problems: Problem[] = [...part1, ...part2, ...part3]
export const topicOf = Object.fromEntries([...topics, ...families].map(t => [t.id, t]))
/** The 21 sorts are extra. They are not part of the 75. */
export const isSort = (id: number) => id > 200 && id < 1000
export const deckOf = (id: number): Problem[] => isSort(id) ? sorts : problems
/** The question d places further in the same list, wrapping around. */
export const near = (q: Problem, d: number) => { const l = deckOf(q.id); return l[(l.findIndex(p => p.id === q.id) + d + l.length) % l.length] }
export const byId: Record<number, Problem> = Object.fromEntries([...problems, ...sorts].map(p => [p.id, p]))
export const bySlug = Object.fromEntries([...problems, ...sorts].map(p => [p.slug, p]))
export const byTopic = Object.fromEntries([...topics, ...families].map(t => [t.id, [...problems, ...sorts].filter(p => p.topic === t.id)]))

if (problems.length !== 75 || new Set(problems.map(p => p.name)).size !== 75)
  throw new Error(`Expected exactly 75 unique questions, found ${problems.length}`)

export interface CodeLine { text: string; note?: string; label?: string }
export interface Parsed { lines: CodeLine[]; plain: string; blanks: string[]; masked: string }

/** Splits the marked-up code into clean lines, notes, and Level 2 blanks. */
export function parseCode(src: string): Parsed {
  const lines: CodeLine[] = []
  const blanks: string[] = []
  const masked: string[] = []
  for (const raw of src.split('\n')) {
    const m = raw.match(/^(.*?)\s*\/\/~(\w)?\|\s*(.*)$/)
    const body = m ? m[1] : raw
    masked.push(body.replace(/«(.*?)»/g, (_, e) => `«${blanks.push(e) - 1}»`))
    lines.push({ text: body.replace(/[«»]/g, ''), label: m?.[2], note: m?.[3] })
  }
  return { lines, plain: lines.map(l => l.text).join('\n'), blanks, masked: masked.join('\n') }
}
