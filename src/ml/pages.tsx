import { Suspense, lazy, useState } from 'react'
import { Toon } from '../components/bits'
import { families, familyOf, toonOf, topicBySlug, topicMatches, topics, type Topic } from './index'

// the pictures are big, so they load only when somebody opens this section
const Show = lazy(() => import('./views')), Hero = lazy(() => import('./views').then(m => ({ default: m.Hero })))
const wait = <div className="stage labM waitM"><p>Opening the picture</p></div>
const link = (t: Topic) => `#ml-${t.slug}`

const Card = ({ t }: { t: Topic }) => <li><a href={link(t)}><Toon id={toonOf(t)} /><b>{t.name}</b><span>{t.line}</span></a></li>
const parts = ['Machine learning', 'Deep learning', 'Language'] as const, said = { 'Machine learning': 'The machine learns from examples instead of following rules that somebody wrote.', 'Deep learning': 'Machine learning with many layers of small neurons. It finds the useful patterns itself.', Language: 'How a machine reads text, and how it writes a sentence.' }
const needs: [string, string, string][] = [['House sizes and prices', 'a price for a new house', 'linear-regression'], ['Messages marked as spam or not', 'to sort new messages', 'naive-bayes'], ['Customers without any labels', 'groups that belong together', 'k-means'], ['A table with many columns', 'a strong yes or no answer', 'gradient-boosting'], ['A decision you must explain', 'rules that people can read', 'decision-tree'], ['Photos', 'to know what is in them', 'cnn'], ['A lot of text', 'answers, translations or summaries', 'transformer']]

/** All difficult words of this section in one list. */
function WordList() {
  const [q, set] = useState(''), all = topics.flatMap(t => t.words.map(([a, b]) => ({ a, b, t }))).filter((w, i, xs) => xs.findIndex(x => x.a === w.a) === i).sort((x, y) => x.a.localeCompare(y.a)), hit = all.filter(w => `${w.a} ${w.b}`.toLowerCase().includes(q.trim().toLowerCase()))
  return <section className="band"><div className="wrap"><div className="titleRow"><h2>Difficult words, said simply</h2><input id="ml-words" type="search" placeholder="Search: gradient, recall, token" aria-label="Search the word list" value={q} onChange={e => set(e.target.value)} /></div>
    {hit.length ? <dl className="glossM">{hit.map(w => <div key={w.a} className={`c-${familyOf(w.t).color}`}><dt>{w.a}</dt><dd>{w.b} <a href={link(w.t)}>{w.t.name}</a></dd></div>)}</dl> : <p className="nothing">No word matches “{q}”.</p>}</div></section>
}

export function MlHome() {
  return <>
    <section className="sqlHead"><div className="wrap openRow"><div><h1>See how machines learn</h1><p className="lead">{topics.length} moving pictures of machine learning, deep learning and language. Nothing to memorize here. Drag things, press buttons, and watch what happens.</p><p className="lead">The pictures run the real calculations in your browser.</p>
      <div className="row"><a className="btn fill" href={link(topics[0])}>Start with the first picture</a><a className="btn" href="#ml-neural-network">Open the playground</a></div></div>
      <Suspense fallback={wait}><Hero /></Suspense></div></section>
    {parts.map((p, i) => <section key={p} className={`band ${i % 2 ? 'soft' : ''}`}><div className="wrap"><h2>{p === 'Language' ? 'Language and transformers' : p}</h2><p className="lead">{said[p]}</p>
      {families.filter(f => f.part === p).map(f => <div key={f.id} className={`sortFam c-${f.color}`}>{p === 'Machine learning' && <><h3>{f.name}</h3><p>{f.clue}.</p></>}<ul className="sortCards mlCards">{topics.filter(t => t.group === f.id).map(t => <Card key={t.slug} t={t} />)}</ul></div>)}</div></section>)}
    <section className="band soft"><div className="wrap"><h2>Which one do I need?</h2><div className="gridWrap"><table className="cmpT vs"><thead><tr><th scope="col">You have</th><th scope="col">You want</th><th scope="col">Look at</th></tr></thead><tbody>{needs.map(([a, b, s]) => <tr key={s}><th scope="row">{a}</th><td>{b}</td><td><a href={`#ml-${s}`}>{topicBySlug[s].name}</a></td></tr>)}</tbody></table></div></div></section>
    <WordList /></>
}

export function MlPage({ t }: { t: Topic }) {
  const f = familyOf(t), i = topics.indexOf(t), prev = topics.at(i - 1)!, next = topics[(i + 1) % topics.length]
  return <article><header className={`qhead mlHead c-${f.color}`}><div className="wrap"><Toon id={toonOf(t)} /><div><div className="row"><a className="tag" href="#ml">{f.part}</a><span className="tag">{f.name}</span></div>
    <h1>{t.name}</h1><p className="phrase">{t.line}</p><p>{t.idea}</p></div></div></header>
    <div className="wrap qbody"><section aria-label="The moving picture"><Suspense fallback={wait}><Show slug={t.slug} /></Suspense></section>
      <section className="lookM"><div><h2>What to look for</h2><ol>{t.look.map((x, k) => <li key={x}><b>{k + 1}</b>{x}</li>)}</ol></div><div><h2>Try this</h2><ul>{t.tries.map(x => <li key={x}>{x}</li>)}</ul><h2 className="meet">Where you meet it</h2><p>{t.use}</p></div></section>
      <section><h2>In simple words</h2><dl className={`glossM c-${f.color}`}>{t.words.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></section>
      <nav className="pn" aria-label="Neighbouring pictures"><a href={link(prev)}><span>Previous</span><b>{prev.name}</b></a><a href={link(next)}><span>Next</span><b>{next.name}</b></a></nav></div></article>
}

export function MlBand() {
  return <section className="band soft"><div className="wrap"><h2>See how machines learn</h2><p className="lead">Draw a digit and watch a network read it. Move the line between a false alarm and a missed case. {topics.length} moving pictures, from K-nearest neighbours to transformers.</p>
    <ul className="sortCards mlCards">{['neural-network', 'cnn', 'knn', 'k-means', 'decision-tree', 'bias-variance', 'confusion-matrix', 'attention', 'transformer', 'text-generation'].map(s => <Card key={s} t={topicBySlug[s]} />)}</ul><div className="row moreM"><a className="btn fill" href="#ml">Open machine learning</a></div></div></section>
}
export { topicBySlug, topicMatches, topics }
