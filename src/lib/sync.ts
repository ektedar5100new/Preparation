import { attachRemote, detachRemote, type Progress } from './store'

declare const __ARTIFACT__: boolean
type Db = { doc(p: string): { get(): Promise<{ exists: boolean; data(): Progress; metadata?: { fromCache?: boolean } }>; set(v: Progress): Promise<void> } }
type Claude = { use(n: string): Promise<unknown> }

export interface Account { name: string }
type Listener = (a: Account | null) => void
export interface Auth { signIn(): Promise<void>; signOut(): Promise<void> }

/** One write at a time, always ending with the newest state. */
function writer(set: (p: Progress) => Promise<void>) {
  let next: Progress | null = null, running = false
  return async (p: Progress) => {
    next = p; if (running) return
    running = true
    while (next) { const v: Progress = next; next = null; try { await set(JSON.parse(JSON.stringify(v))) } catch { /* the browser copy is kept */ } }
    running = false
  }
}

/** Hosted on claude.ai: each signed-in viewer has a private document. Self-hosted: Firebase, when it is configured. */
export async function startSync(onUser: Listener): Promise<Auth | null> {
  if (__ARTIFACT__) {
    const claude = (window as { claude?: Claude }).claude
    if (!claude?.use) return null
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]) as [Db | null, { id(): Promise<string | null> } | null]
    const id = await user?.id()
    if (!db || !id) return null
    try {
      const ref = db.doc(`data/users/${id}/progress`), snap = await ref.get()
      if (snap.metadata?.fromCache && !snap.exists) return null
      attachRemote(snap.exists ? JSON.parse(JSON.stringify(snap.data())) : null, writer(p => ref.set(p)), 'Synced to your account')
    } catch { detachRemote() }
    return null
  }
  if (!import.meta.env.VITE_FIREBASE_API_KEY) return null
  const { connect } = await import('./firebase')
  return connect(onUser, writer)
}
