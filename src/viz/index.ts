import { v1 } from './t01-23.ts'
import { v2 } from './t24-48.ts'
import { v3 } from './t49-75.ts'
import type { Trace } from './kit.ts'
export type { Frame, Panel, Tone } from './kit.ts'

const all: Record<number, () => Trace> = { ...v1, ...v2, ...v3 }
const cache = new Map<number, Trace>()
export function trace(id: number): Trace {
  if (!cache.has(id)) cache.set(id, all[id]())
  return cache.get(id)!
}
