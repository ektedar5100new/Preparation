/** A small stage for diagrams: characters, boxes, wires, and messages that travel. No React in here. */
export type Tone = 'a' | 'b' | 'g' | 'o' | 'r' | 'x' // active, blue, good, orange, bad, faded
export type Icon = 'user' | 'phone' | 'server' | 'db' | 'cache' | 'lb' | 'cloud' | 'book' | 'queue' | 'worker' | 'bell' | 'lock' | 'cpu' | 'disk' | 'proc' | 'thread' | 'car' | 'shop' | 'bank' | 'bike' | 'gate' | 'file' | 'bucket' | 'pin'
export type XY = [number, number]
/** A character or box by id, or a point. */
export type Place = string | XY

export interface NodeI { k: 'node'; id: string; icon: Icon; x: number; y: number; t: string; sub?: string; tone?: Tone; dock?: 't' | 'b' | 'l' | 'r'; z?: number }
export interface BoxI { k: 'box'; id: string; x: number; y: number; w: number; h: number; t: string; tone?: Tone; fs?: number; cap?: string; dash?: boolean
  /** Only a background, so messages may lie across its edge. */
  clear?: boolean }
export interface TextI { k: 'text'; id: string; x: number; y: number; t: string; fs?: number; tone?: Tone; at?: 's' | 'm' | 'e' }
export interface LineI { k: 'line'; id: string; a: Place; b: Place; p: [number, number, number, number]; tone?: Tone; dash?: boolean; arrow?: boolean; flow?: boolean; t?: string }
export interface PackI { k: 'pack'; id: string; t: string; tone: Tone; via: Place[]; path: XY[]; d: number
  /** It melts into the box it lands on, so it does not hide the words there. */
  soak?: boolean }
export interface BarI { k: 'bar'; id: string; x: number; y: number; w: number; v: number; t: string; tone?: Tone }
export interface RingI { k: 'ring'; id: string; x: number; y: number; r: number }
export type Item = NodeI | BoxI | TextI | LineI | PackI | BarI | RingI
export interface Shot { s: number; note: string; items: Item[] }

export const W = 460, H = 310
export const packW = (t: string) => Math.max(26, t.length * 7.4 + 14)
/** Text size that fits the box. The check script refuses anything under 11. */
export const fit = (b: BoxI) => b.fs ?? Math.min(15, Math.max(8, (b.w - 6) / (Math.max(1, b.t.length) * .56)))

type Opt<T> = Partial<Omit<T, 'k' | 'id'>>

/** Change things, then `say` a line. Every `say` is one frame, and whatever you did not touch stays. */
export class Scene {
  shots: Shot[] = []
  private m = new Map<string, Item>()
  private rest = new Map<string, XY>()
  private flown = 0

  private put_(i: Item) { this.m.set(i.id, i); return this }
  node(id: string, icon: Icon, x: number, y: number, t = '', o: Opt<NodeI> = {}) { return this.put_({ k: 'node', id, icon, x, y, t, ...o }) }
  box(id: string, x: number, y: number, w: number, h: number, t: string | number = '', o: Opt<BoxI> | Tone = {}) { return this.put_({ k: 'box', id, x, y, w, h, t: String(t), ...(typeof o === 'string' ? { tone: o } : o) }) }
  text(id: string, x: number, y: number, t: string | number, o: Opt<TextI> | Tone = {}) { return this.put_({ k: 'text', id, x, y, t: String(t), ...(typeof o === 'string' ? { tone: o } : o) }) }
  link(a: Place, b: Place, o: Opt<LineI> & { id?: string } = {}) { return this.put_({ k: 'line', id: o.id ?? `${a}>${b}`, a, b, p: [0, 0, 0, 0], ...o }) }
  bar(id: string, x: number, y: number, w: number, v: number, t = '', tone?: Tone) { return this.put_({ k: 'bar', id, x, y, w, v: Math.max(0, Math.min(1, v)), t, tone }) }
  ring(id: string, x: number, y: number, r: number) { return this.put_({ k: 'ring', id, x, y, r }) }
  /** A message that stays. If it is already on stage, it starts from where it is. */
  put(id: string, t: string | number, tone: Tone, ...via: Place[]) { return this.put_({ k: 'pack', id, t: String(t), tone, via, path: [], d: 0 }) }
  go(id: string, ...via: Place[]) { const p = this.get(id) as PackI; p.via = via; return this }
  /** A message that is gone in the next frame. */
  fly(t: string | number, tone: Tone, ...via: Place[]) { return this.put_({ k: 'pack', id: `fly${this.shots.length}-${this.flown++}`, t: String(t), tone, via, path: [], d: 0 }) }
  set(id: string, o: Opt<NodeI> | Opt<BoxI> | Opt<TextI> | Opt<LineI> | Opt<BarI>) { Object.assign(this.get(id), o); return this }
  tone(t: Tone | undefined, ...ids: string[]) { ids.forEach(i => { (this.get(i) as NodeI).tone = t }); return this }
  del(...ids: string[]) { ids.forEach(i => { if (!this.m.delete(i)) throw new Error(`nothing called ${i}`); this.rest.delete(i) }); return this }
  has(id: string) { return this.m.has(id) }
  get(id: string) { const i = this.m.get(id); if (!i) throw new Error(`nothing called ${id}`); return i }

  private mid(p: Place): XY {
    if (typeof p !== 'string') return p
    const i = this.get(p); if (i.k === 'node') return [i.x, i.y]
    if (i.k === 'box') return [i.x + i.w / 2, i.y + i.h / 2]
    throw new Error(`cannot travel to ${p}`)
  }
  /** Where a wire leaves a character or box, on the way to `to`. */
  private edge(p: Place, to: XY): XY {
    const [x, y] = this.mid(p); if (typeof p !== 'string') return [x, y]
    const i = this.get(p) as NodeI | BoxI, hw = i.k === 'box' ? i.w / 2 + 2 : 27 * (i.z ?? 1), hh = i.k === 'box' ? i.h / 2 + 2 : 27 * (i.z ?? 1)
    const dx = to[0] - x, dy = to[1] - y, f = Math.min(dx ? hw / Math.abs(dx) : 9, dy ? hh / Math.abs(dy) : 9)
    return [x + dx * f, y + dy * f]
  }

  say(s: number, note: string) {
    const full: Record<string, number> = {}, packs = [...this.m.values()].filter(i => i.k === 'pack')
    const seen: Record<string, number> = {}
    for (const p of packs) {
      const end = p.via[p.via.length - 1], old = this.rest.get(p.id), pts = p.via.slice(0, -1).map(v => this.mid(v))
      let dock = this.mid(end)
      if (typeof end === 'string') {
        const n = this.get(end), k = full[end] = (full[end] ?? -1) + 1
        if (n.k === 'node') {
          const z = n.z ?? 1, w = packW(p.t) / 2, side = n.dock ?? 't'
          dock = side === 't' ? [n.x, n.y - 25 * z - 13 - k * 25] : side === 'b' ? [n.x, n.y + (n.sub ? 73 : 58) + k * 25] : [n.x + (side === 'r' ? 1 : -1) * (30 * z + w), n.y - 12 + k * 25]
        } else if (n.k === 'box' && p.id.startsWith('fly')) p.soak = true
        else dock = [dock[0], dock[1] + k * 25]
      }
      const half = packW(p.t) / 2 + 2; dock = [Math.max(half, Math.min(W - half, dock[0])), Math.max(12, Math.min(H - 12, dock[1]))]
      const road = JSON.stringify(p.via); p.d = p.via.length > 1 ? (seen[road] = (seen[road] ?? -1) + 1) : 0
      p.path = old ? [old, ...pts, dock] : [...pts, dock]
      this.rest.set(p.id, dock)
    }
    // a wire lights up while something travels on it
    const lit = new Map<string, Tone>()
    for (const p of packs) for (let i = 1; i < p.via.length; i++) { lit.set(`${p.via[i - 1]}>${p.via[i]}`, p.tone); lit.set(`${p.via[i]}>${p.via[i - 1]}`, p.tone) }
    const items = [...this.m.values()].map(i => {
      if (i.k !== 'line') return structuredClone(i)
      const A = this.edge(i.a, this.mid(i.b)), B = this.edge(i.b, this.mid(i.a))
      return { ...structuredClone(i), p: [...A, ...B].map(v => Math.round(v * 10) / 10) as LineI['p'], tone: i.tone ?? lit.get(`${i.a}>${i.b}`) }
    })
    this.shots.push({ s, note, items })
    for (const p of packs) if (p.id.startsWith('fly')) { this.m.delete(p.id); this.rest.delete(p.id) } else p.via = [p.via[p.via.length - 1]]
    return this
  }
}
