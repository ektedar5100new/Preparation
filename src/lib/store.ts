import { useSyncExternalStore } from 'react'
import { byTopic, problems, sorts, topics } from '../data'

export type Rating = 'easy' | 'partial' | 'forgot'
/** box 0 = not started or forgotten; boxes 1 to 5 use the intervals below. */
export interface Card { box: number; due: string; last: Rating; t: number; forgot: number }
export interface Progress { cards: Record<string, Card>; days: string[]; t: number }

export const INTERVALS = [1, 3, 7, 14, 30]
const KEY = 'dsa-memory-machine'
export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const plusDays = (n: number, from = new Date()) => { const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + n); return day(d) }

const empty: Progress = { cards: {}, days: [], t: 0 }
export const readLocal = <T,>(k: string, or: T): T => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) as T : or } catch { return or } }
export const writeLocal = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }

let state: Progress = readLocal(KEY, empty)
const subs = new Set<() => void>()
let push: ((p: Progress) => void) | null = null
let sync = 'Saved in this browser'
const emit = () => subs.forEach(f => f())
const save = (p: Progress, remote = true) => { state = p; writeLocal(KEY, p); emit(); if (remote) push?.(p) }

/** Keeps the newest review of each question from both sides. */
export function merge(a: Progress, b: Progress): Progress {
  const since = Math.max(resetAt(a), resetAt(b))
  const cards: Record<string, Card> = {}
  for (const src of [a, b]) for (const [k, c] of Object.entries(src.cards ?? {})) if (c.t > since && (!cards[k] || c.t > cards[k].t)) cards[k] = c
  return { cards, days: [...new Set([...(a.days ?? []), ...(b.days ?? [])])].sort(), t: Math.max(a.t, b.t), ...(since ? { reset: since } : {}) } as Progress
}
const resetAt = (p: Progress) => (p as { reset?: number }).reset ?? 0

/** Called by a sync provider after sign-in: merges what the server has, then keeps it updated. */
export function attachRemote(remote: Progress | null, write: (p: Progress) => void, label: string) {
  if (remote) save(merge(state, remote), false)
  push = write; sync = label
  if (JSON.stringify(remote) !== JSON.stringify(state) && Object.keys(state.cards).length) write(state)
  emit()
}
export function detachRemote(label = 'Saved in this browser') { push = null; sync = label; emit() }

export function rate(id: number, r: Rating) {
  const old = state.cards[id], box = r === 'easy' ? Math.min(5, (old?.box ?? 0) + 1) : r === 'partial' ? Math.max(1, old?.box ?? 1) : 0
  const wait = r === 'easy' ? INTERVALS[box - 1] : r === 'partial' ? 1 : 0
  const today = day()
  save({ ...state, cards: { ...state.cards, [id]: { box, due: plusDays(wait), last: r, t: Date.now(), forgot: (old?.forgot ?? 0) + (r === 'forgot' ? 1 : 0) } }, days: state.days.includes(today) ? state.days : [...state.days, today], t: Date.now() })
  return wait
}
export const resetAll = () => save({ cards: {}, days: [], t: Date.now(), reset: Date.now() } as Progress)

export const useProgress = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => state)
export const useSync = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => sync)

export type Status = 'new' | 'remembered' | 'revise'
export const statusOf = (p: Progress, id: number): Status => { const c = p.cards[id]; return !c ? 'new' : c.last === 'easy' ? 'remembered' : 'revise' }

export function summary(p: Progress) {
  const today = day()
  const remembered = problems.filter(q => statusOf(p, q.id) === 'remembered')
  const revise = problems.filter(q => statusOf(p, q.id) === 'revise')
  const due = [...problems, ...sorts].filter(q => p.cards[q.id] && p.cards[q.id].due <= today)
    .sort((a, b) => rank(p.cards[a.id]) - rank(p.cards[b.id]))
  const mastered = topics.filter(t => byTopic[t.id].every(q => statusOf(p, q.id) === 'remembered'))
  let streak = 0
  const has = new Set(p.days), start = has.has(today) ? 0 : 1
  while (has.has(plusDays(-(start + streak)))) streak++
  const fresh = problems.filter(q => !p.cards[q.id]).slice(0, Math.max(0, 5 - due.length))
  return { remembered, revise, due, mastered, streak, fresh, today: [...due, ...fresh] }
}
/** Forgotten first, then partly remembered, then the lowest box. */
const rank = (c: Card) => (c.last === 'forgot' ? 0 : c.last === 'partial' ? 10 : 20) + c.box - Math.min(c.forgot, 5) / 10
