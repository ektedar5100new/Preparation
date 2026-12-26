import { MotionConfig } from 'framer-motion'
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { bySlug, isSort, problems, sorts, topicOf } from './data'
import { learnBySlug, learnMatches, learnQuestions, sectionOf, sections } from './learn'
import { LearnHome, LearnPage } from './learn/pages'
import { MlHome, MlPage, topicBySlug, topicMatches, topics } from './ml/pages'
import { familyOf } from './ml'
import { readLocal, useSync, writeLocal } from './lib/store'
import { startSync, type Account, type Auth } from './lib/sync'
import { go, matches, typing, useHash } from './lib/ui'
import About from './pages/About'
import Cards from './pages/Cards'
import Home from './pages/Home'
import Interview from './pages/Interview'
import { AllQuestions, Revise } from './pages/Lists'
import ProblemPage from './pages/ProblemPage'
import ProgressPage from './pages/Progress'
import Test, { useRandom } from './pages/Test'
import Trainer from './pages/Trainer'
import { SortHome } from './sort/pages'
import { SqlHome, SqlPage, sqlMatches } from './sql/pages'
import { sqlBySlug, sqlQuestions } from './sql/questions'
const MapPage = lazy(() => import('./pages/MapPage'))

const nav: [string, string][] = [['home', 'Home'], ['map', 'Memory Map'], ['questions', '75 Questions'], ['revise', 'Revision'], ['test', 'Test Me'], ['trainer', 'Code Trainer'], ['sorting', 'Sorting'], ['sql', 'SQL'], ['sd', 'System Design'], ['os', 'OS'], ['ml', 'ML & AI'], ['progress', 'Progress'], ['about', 'About']]

function Search() {
  const [q, set] = useState(''), [at, setAt] = useState(0), box = useRef<HTMLInputElement>(null)
  // a question with the word in its name comes before one that only mentions it
  const word = q.trim().toLowerCase(), has = (p: { name: string }) => +p.name.toLowerCase().includes(word), named = (a: { name: string }, b: { name: string }) => has(b) - has(a)
  const hits = q.trim() ? [...problems.filter(p => matches(p, q)).slice(0, 6).map(p => ({ id: p.id, name: p.name, sub: topicOf[p.topic].name, to: `q-${p.slug}` })), ...sorts.filter(p => matches(p, q)).slice(0, 5).map(p => ({ id: p.id, name: p.name, sub: 'Sorting', to: `q-${p.slug}` })), ...sqlQuestions.filter(p => sqlMatches(p, q)).slice(0, 5).map(p => ({ id: p.id, name: p.name, sub: 'SQL', to: `sql-${p.slug}` })), ...learnQuestions.filter(p => learnMatches(p, q)).sort(named).slice(0, 6).map(p => ({ id: p.id, name: p.name, sub: sectionOf(p).short, to: `${sectionOf(p).key}-${p.slug}` })), ...topics.filter(t => topicMatches(t, q)).sort(named).slice(0, 6).map(t => ({ id: t.slug, name: t.name, sub: familyOf(t).part, to: `ml-${t.slug}` }))].sort(named).slice(0, 12) : []
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === '/' && !typing(e)) { e.preventDefault(); box.current?.focus() } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  const open = (i: number) => { if (hits[i]) { go(hits[i].to); set(''); box.current?.blur() } }
  return <div className="search"><input id="global-search" ref={box} type="search" placeholder="Search" aria-label="Search all questions by name or pattern" value={q} onChange={e => { set(e.target.value); setAt(0) }} onBlur={() => setTimeout(() => set(''), 180)}
    onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setAt(Math.min(at + 1, hits.length - 1)) } else if (e.key === 'ArrowUp') { e.preventDefault(); setAt(Math.max(0, at - 1)) } else if (e.key === 'Enter') open(at); else if (e.key === 'Escape') set('') }} />
    {q.trim() && <ul>{hits.length ? hits.map((p, i) => <li key={p.id}><button className={i === at ? 'on' : ''} onMouseDown={e => { e.preventDefault(); open(i) }}><b>{p.name}</b><span>{p.sub}</span></button></li>) : <li className="nohit">No question matches “{q}”.</li>}</ul>}</div>
}

function useTheme() {
  const [t, set] = useState<string>(() => readLocal('dsa-theme', '') || document.documentElement.dataset.theme || 'light')
  useEffect(() => { document.body.dataset.mode = t }, [t])
  useEffect(() => { const o = new MutationObserver(() => { const v = document.documentElement.dataset.theme; if (v && !readLocal('dsa-theme', '')) set(v) }); o.observe(document.documentElement, { attributeFilter: ['data-theme'] }); return () => o.disconnect() }, [])
  return [t, () => { const n = t === 'dark' ? 'light' : 'dark'; writeLocal('dsa-theme', n); set(n) }] as const
}

export default function App() {
  const h = useHash(), [theme, flip] = useTheme(), sync = useSync(), rnd = useRandom(), [menu, setMenu] = useState(false), [auth, setAuth] = useState<Auth | null>(null), [me, setMe] = useState<Account | null>(null)
  useEffect(() => { startSync(setMe).then(setAuth).catch(() => { }) }, [])
  useEffect(() => setMenu(false), [h])
  const dash = h.indexOf('-'), kind = dash < 0 ? h : h.slice(0, dash), q = bySlug[dash < 0 ? '' : h.slice(dash + 1)]
  const spare = useMemo(() => rnd(), [h]), sq = sqlBySlug[dash < 0 ? '' : h.slice(dash + 1)]
  const part = kind.replace('test', ''), sec = part === 'sd' || part === 'os' ? sections[part] : null, lq = sec && learnBySlug[h.replace('test-', '-')], ml = kind === 'ml' ? topicBySlug[h.slice(3)] : undefined
  const page = kind === 'map' ? <Suspense fallback={<p className="wrap page">Opening the map</p>}><MapPage /></Suspense> : kind === 'questions' ? <AllQuestions /> : kind === 'q' && q ? <ProblemPage q={q} /> : kind === 'revise' ? <Revise />
    : kind === 'cards' ? <Cards today={h === 'cards-today'} key={h} /> : kind === 'test' ? <Test q={q ?? spare} key={(q ?? spare).id} /> : kind === 'trainer' ? <Trainer q={q ?? problems[30]} /> : (kind === 'sql' || kind === 'sqltest') ? sq ? <SqlPage q={sq} test={kind === 'sqltest'} key={h} /> : <SqlHome /> : sec ? lq ? <LearnPage q={lq} test={kind !== part} key={h} /> : <LearnHome s={sec} key={part} /> : kind === 'ml' ? ml ? <MlPage t={ml} key={h} /> : <MlHome /> : kind === 'sorting' ? <SortHome /> : kind === 'interview' ? <Interview /> : kind === 'progress' ? <ProgressPage /> : kind === 'about' ? <About /> : <Home />
  const cur = sec ? part : kind === 'sqltest' ? 'sql' : kind === 'q' ? q && isSort(q.id) ? 'sorting' : 'questions' : kind === 'cards' ? 'revise' : kind === 'interview' ? 'test' : nav.some(n => n[0] === kind) ? kind : 'home'
  useEffect(() => { document.title = (kind === 'q' && q) || sq || lq || ml ? `${(ml || lq || (sq ?? q)).name} | Interview Hacks` : 'Interview Hacks' }, [h])
  return <MotionConfig reducedMotion="user">
    <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
    <header className="nav"><a className="logo" href="#home"><svg viewBox="0 0 32 40" aria-hidden="true"><path d="M7 26h18l3 12H4Z" /><circle cx="16" cy="15" r="13" /><circle cx="11" cy="19" r="4" className="c1" /><circle cx="20" cy="20" r="4" className="c2" /><circle cx="16" cy="12" r="4" className="c3" /></svg><span>Interview Hacks</span></a>
      <button className="burger" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>Menu</button>
      <nav id="menu" className={menu ? 'open' : ''}>{nav.map(([k, l]) => <a key={k} href={`#${k}`} aria-current={cur === k ? 'page' : undefined}>{l}</a>)}</nav>
      <Search /><button className="theme" onClick={flip} aria-label={theme === 'dark' ? 'Use the light theme' : 'Use the dark theme'}><svg viewBox="0 0 24 24" aria-hidden="true">{theme === 'dark' ? <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19" /></> : <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />}</svg></button>
      {auth && (me ? <button onClick={() => auth.signOut()} title={me.name}>Sign out</button> : <button onClick={() => auth.signIn().catch(() => { })}>Sign in</button>)}</header>
    <main id="main" tabIndex={-1}>{page}</main>
    <footer><div className="wrap"><div><b>INTERVIEW HACKS</b><p>75 questions. 75 C++ solutions. 21 sorting algorithms. SQL, system design, operating systems and machine learning. Visualize the logic. Remember the code. Crack the interview.</p></div><div><p>Designed and Created by Ektedar Ahmad.</p><p className="small">{sync}</p></div></div></footer>
  </MotionConfig>
}
