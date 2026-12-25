import { creator } from '../data/creator'
export default function About() {
  const links = [['LinkedIn', creator.linkedin], ['GitHub', creator.github], ['Portfolio', creator.portfolio]]
  return <div className="about"><div className="wrap page"><div className="who">{creator.photo ? <img src={creator.photo} alt={creator.name} /> : <div className="photo" role="img" aria-label="Space for a profile photo"><svg viewBox="0 0 120 120"><circle cx="60" cy="46" r="22" /><path d="M20 116q4 -38 40 -38t40 38" /></svg></div>}
    <h2>{creator.name}</h2><p>Founder and creator</p><ul>{links.map(([n, u]) => <li key={n}>{u ? <a className="btn" href={u} target="_blank" rel="noreferrer">{n}</a> : <span className="empty">{n}: not added yet</span>}</li>)}</ul></div>
    <div className="story"><h1>DSA Memory Machine</h1><p className="tagline">See It. Understand It. Remember It. Solve It.</p>
      <p>I created this platform to make Data Structures and Algorithms easier to remember.</p><p>Many students understand a DSA question while studying but forget the solution when they face it again during an interview.</p><p>This platform is built around a different learning approach: visual understanding, pattern recognition, memory associations, and active recall.</p><p>My goal is to help students remember the questions, understand the logic, reproduce the C++ code, and confidently explain their solutions in technical interviews.</p></div></div></div>
}
