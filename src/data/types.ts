export type Difficulty = 'Easy' | 'Medium'

/** One entry of the question collection. `code` carries two kinds of markup that
 *  parseCode() strips before display:
 *    «expr»          an expression that Level 2 of the Code Trainer hides
 *    //~x| note      a line note; x is an optional label the animation points at */
export interface Problem {
  id: number
  lc: number
  slug: string
  name: string
  diff: Difficulty
  topic: string
  also: string[]
  phrase: string
  picture: string
  ask: string
  steps: string[]
  code: string
  pre?: string
  time: string
  space: string
  why: [string, string]
  say: string
  brute?: [string, string]
  trap: string
  quiz: [string, string, string, string]
  ex: [string, string]
  tests: string
}
