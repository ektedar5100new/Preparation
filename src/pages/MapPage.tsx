import { Background, BackgroundVariant, Controls, Handle, Position, ReactFlow, ReactFlowProvider, useReactFlow, type Edge, type Node, type NodeProps } from '@xyflow/react'
import '@xyflow/react/dist/base.css'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { byTopic, problems, topics } from '../data'
import { statusOf, useProgress } from '../lib/store'
import { go, matches } from '../lib/ui'

type D = { label: string; c?: string; sub?: string; open?: boolean; hit?: boolean; dim?: boolean; status?: string; left?: boolean }
const H = ({ d }: { d: D }) => <><Handle type="target" position={d.left ? Position.Right : Position.Left} /><Handle type="source" position={d.left ? Position.Left : Position.Right} /></>
const Root = ({ data }: NodeProps<Node<D>>) => <div className="fn root"><Handle id="l" type="source" position={Position.Left} /><Handle id="r" type="source" position={Position.Right} />{data.label}</div>
const Topic = ({ data: d }: NodeProps<Node<D>>) => <div className={`fn topic c-${d.c} ${d.dim ? 'dim' : ''}`}><H d={d} /><b>{d.label}</b><small>{d.sub}</small><i>{d.open ? '−' : '+'}</i></div>
const Leaf = ({ data: d }: NodeProps<Node<D>>) => <div className={`fn leaf c-${d.c} ${d.hit ? 'hit' : ''} ${d.dim ? 'dim' : ''} ${d.status}`}><H d={d} /><span />{d.label}</div>
const types = { root: Root, topic: Topic, leaf: Leaf }
const topicByName = Object.fromEntries(topics.map(t => [t.name, t.id]))

function Flow() {
  const p = useProgress(), flow = useReactFlow(), [open, setOpen] = useState<Set<string>>(() => new Set(['window', 'twoptr', 'list'])), [q, setQ] = useState(''), [shared, setShared] = useState(false), [hover, setHover] = useState(''), narrow = innerWidth < 760
  const hits = useMemo(() => q.trim() ? new Set(problems.filter(x => matches(x, q)).map(x => x.id)) : null, [q])
  const { nodes, edges, shown } = useMemo(() => {
    const nodes: Node<D>[] = [], edges: Edge[] = []; let shown = 0
    const isOpen = (id: string) => hits ? byTopic[id].some(x => hits.has(x.id)) : open.has(id)
    const height = (id: string) => isOpen(id) ? Math.max(76, byTopic[id].length * 54 + 22) : 76
    const place = (list: typeof topics, left: boolean) => {
      let y = -list.reduce((s, t) => s + height(t.id), 0) / 2
      for (const t of list) {
        const h = height(t.id), mid = y + h / 2, o = isOpen(t.id), n = byTopic[t.id], x = left ? -446 : 210
        nodes.push({ id: t.id, type: 'topic', position: { x, y: mid - 26 }, data: { label: t.name, c: t.color, sub: `${n.filter(z => statusOf(p, z.id) === 'remembered').length} of ${n.length} remembered`, open: o, left, dim: !!hits && !o } })
        edges.push({ id: `r-${t.id}`, source: 'root', sourceHandle: left ? 'l' : 'r', target: t.id, className: `c-${t.color}` })
        if (o) n.forEach((z, i) => { shown++; nodes.push({ id: `q${z.id}`, type: 'leaf', position: { x: left ? -920 : 516, y: mid - n.length * 27 + i * 54 + 4 }, data: { label: z.name, c: t.color, left, status: statusOf(p, z.id), hit: !!hits?.has(z.id), dim: !!hits && !hits.has(z.id) } }); edges.push({ id: `e${z.id}`, source: t.id, target: `q${z.id}`, className: `c-${t.color}` }) })
        y += h
      }
    }
    nodes.push({ id: 'root', type: 'root', position: { x: -105, y: -38 }, data: { label: '75 DSA INTERVIEW QUESTIONS' } })
    if (narrow) place(topics, false)
    else { let a = 0; const total = topics.reduce((s, t) => s + height(t.id), 0), R: typeof topics = [], L: typeof topics = []; topics.forEach(t => { (a < total / 2 ? R : L).push(t); a += height(t.id) }); place(R, false); place(L.reverse(), true) }
    for (const z of problems) if (nodes.some(n => n.id === `q${z.id}`) && (shared || hover === `q${z.id}`)) for (const s of z.also) if (topicByName[s]) edges.push({ id: `s${z.id}-${s}`, source: `q${z.id}`, target: topicByName[s], className: 'shared', type: 'straight' })
    return { nodes, edges, shown }
  }, [open, hits, p, shared, hover, narrow])
  const fit = useCallback(() => setTimeout(() => { if (narrow) flow.setViewport({ x: 72, y: (document.querySelector('.canvas')?.clientHeight ?? 480) / 2, zoom: .62 }, { duration: 400 }); else flow.fitView({ duration: 400, padding: .1, maxZoom: 1.1 }) }, 200), [flow, narrow])
  useEffect(() => { if (hits?.size) setTimeout(() => flow.fitView({ nodes: [...hits].map(i => ({ id: `q${i}` })), duration: 400, padding: .3, maxZoom: 1.1 }), 60) }, [hits, flow])
  return <div className="mapPage"><div className="mapBar"><h1>Memory map</h1>
    <input id="map-search" type="search" placeholder="Find a question or pattern" aria-label="Search the map" value={q} onChange={e => setQ(e.target.value)} />
    <button onClick={() => { setOpen(new Set(topics.map(t => t.id))); fit() }}>Expand all</button><button onClick={() => { setOpen(new Set()); fit() }}>Collapse all</button>
    <label className="check"><input type="checkbox" checked={shared} onChange={e => setShared(e.target.checked)} />Show shared patterns</label>
    <span className="small">{hits ? `${hits.size} match` : `${shown} of 75 questions open`}</span></div>
    <div className="canvas"><ReactFlow nodes={nodes} edges={edges} nodeTypes={types} minZoom={.15} maxZoom={2} nodesConnectable={false} deleteKeyCode={null} fitView={!narrow} fitViewOptions={{ padding: .06, maxZoom: 1.1 }} onInit={() => { fit() }} proOptions={{ hideAttribution: false }}
      onNodeClick={(_, n) => { if (n.type === 'topic') { setQ(''); setOpen(s => { const x = new Set(s); x.has(n.id) ? x.delete(n.id) : x.add(n.id); return x }) } else if (n.type === 'leaf') go(`q-${problems[+n.id.slice(1) - 1].slug}`); else fit() }}
      onNodeMouseEnter={(_, n) => setHover(n.id)} onNodeMouseLeave={() => setHover('')}>
      <Background variant={BackgroundVariant.Dots} gap={26} size={1.6} /><Controls showInteractive={false} /></ReactFlow></div></div>
}
export default () => <ReactFlowProvider><Flow /></ReactFlowProvider>
