import type { Shot } from './scene.ts'

export interface LearnQ {
  id: number
  slug: string
  name: string
  level: 'Easy' | 'Medium' | 'Hard'
  /** 1 must know, 2 very common, 3 good to know */
  ask1: 1 | 2 | 3
  group: string
  ask: string
  phrase: string
  /** The same idea in everyday life. */
  picture: string
  steps: string[]
  /** Versions of the animation to compare, for example FIFO and LRU. */
  modes?: string[]
  scene: (mode: number) => Shot[]
  /** First row is the heading. */
  table?: string[][]
  code?: [string, string]
  /** Case studies only: what to say in the first ten minutes. */
  plan?: { needs: string[]; numbers: [string, string][]; api: string[]; data: string[]; choices: [string, string][] }
  trap: string
  say: string
  follow: [string, string][]
  /** Question, right answer, wrong answers. */
  quiz: [string, string, ...string[]][]
}
export interface Group { id: string; name: string; color: string; clue: string; toon: number }
