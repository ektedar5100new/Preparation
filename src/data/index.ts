import { part1 } from './p01-23.ts'
import { part2 } from './p24-48.ts'
import { part3 } from './p49-75.ts'
import { topics } from './topics.ts'
import type { Problem } from './types.ts'

export type { Problem } from './types.ts'
export { topics } from './topics.ts'

export const problems: Problem[] = [...part1, ...part2, ...part3]
export const topicOf = Object.fromEntries(topics.map(t => [t.id, t]))
export const bySlug = Object.fromEntries(problems.map(p => [p.slug, p]))
export const byTopic = Object.fromEntries(topics.map(t => [t.id, problems.filter(p => p.topic === t.id)]))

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
