export interface SqlQ {
  id: number
  slug: string
  name: string
  level: 'Easy' | 'Medium' | 'Hard'
  /** 1 must know, 2 very common, 3 good to know */
  ask1: 1 | 2 | 3
  group: string
  phrase: string
  ask: string
  steps: string[]
  /** Stages that run live. ⟪, expr AS _⟫ adds a hidden colour column: 1 green, 2 orange, 0 faded. */
  build: [string, string][]
  /** Ways to solve it. The first one is the reference. */
  answers: [string, string][]
  ordered?: boolean
  /** For UPDATE and DELETE: the query that shows the table afterwards. */
  after?: string
  trap: string
  say: string
  follow: [string, string]
  note?: string
}
