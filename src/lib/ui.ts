import { useEffect, useState } from 'react'
import { topicOf, type Problem } from '../data'

export const go = (h: string) => { location.hash = h }
export function useHash() {
  const [h, set] = useState(() => location.hash.slice(1) || 'home')
  useEffect(() => {
    const f = () => { set(location.hash.slice(1) || 'home'); scrollTo(0, 0) }
    addEventListener('hashchange', f); return () => removeEventListener('hashchange', f)
  }, [])
  return h
}
export const tone = (p: Problem) => topicOf[p.topic].color
export const patterns = (p: Problem) => [topicOf[p.topic].name, ...p.also]
export const matches = (p: Problem, q: string) => {
  const s = q.trim().toLowerCase()
  return !s || [p.name, p.lc ? String(p.lc) : '', p.diff, p.phrase, ...patterns(p)].join(' ').toLowerCase().includes(s)
}
/** Same shuffle for the same seed, so options do not jump while you answer. */
export function shuffle<T>(xs: T[], seed: number): T[] {
  const a = [...xs]; let s = seed * 9301 + 49297
  for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1));[a[i], a[j]] = [a[j], a[i]] }
  return a
}
export const typing = (e: KeyboardEvent) => /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName ?? '')

const kw = new Set('auto bool break case char class const continue default delete do double else enum false float for if int long new nullptr operator private public return short signed sizeof static struct switch template this true typedef unsigned using void while'.split(' '))
const ty = new Set('string vector stack queue priority_queue unordered_map unordered_set map set pair greater stringstream ListNode TreeNode Node Solution'.split(' '))
export type Tok = [string, string]
export function tokens(line: string): Tok[] {
  const out: Tok[] = [], re = /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d[\w.]*\b)|([A-Za-z_]\w*)|(\s+)|([^\w\s"'])/g
  for (const m of line.matchAll(re)) {
    const t = m[0]
    out.push([m[1] ? 'cm' : m[2] ? 'st' : m[3] ? 'nu' : m[4] ? kw.has(t) ? 'kw' : ty.has(t) ? 'ty' : line[m.index + t.length] === '(' ? 'fn' : '' : '', t])
  }
  return out
}
