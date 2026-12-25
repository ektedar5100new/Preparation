import { v1 } from './t01-23.ts'
import { v2 } from './t24-48.ts'
import { v3 } from './t49-75.ts'
import { sortTraces } from './sorts.ts'
import { sortById } from '../sort/algos.ts'
import type { Trace } from './kit.ts'
export type { Cmp, Frame, Panel, Tone } from './kit.ts'

const all: Record<number, () => Trace> = { ...v1, ...v2, ...v3 }
const cache = new Map<number, Trace>()
/** Sorts can also run on the visitor's own numbers. Those traces are not cached. */
export function trace(id: number, input?: number[]): Trace {
  const sort = sortTraces[id]
  if (sort && input) return sort(input)
  if (!cache.has(id)) cache.set(id, sort ? sort(sortById[id].demo) : all[id]())
  return cache.get(id)!
}
