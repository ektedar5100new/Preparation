import { initializeApp } from 'firebase/app'
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { doc, getDoc, getFirestore, setDoc } from 'firebase/firestore'
import { attachRemote, detachRemote, type Progress } from './store'
import type { Account, Auth } from './sync'

/** Google sign-in plus one Firestore document per user: users/{uid}. See firestore.rules. */
export function connect(onUser: (a: Account | null) => void, writer: (set: (p: Progress) => Promise<void>) => (p: Progress) => void): Auth {
  const env = import.meta.env
  const app = initializeApp({ apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN, projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID })
  const auth = getAuth(app), db = getFirestore(app)
  onAuthStateChanged(auth, async u => {
    onUser(u && { name: u.displayName ?? u.email ?? 'Signed in' })
    if (!u) return detachRemote()
    const ref = doc(db, 'users', u.uid)
    try {
      const snap = await getDoc(ref)
      attachRemote(snap.exists() ? snap.data() as Progress : null, writer(p => setDoc(ref, p)), 'Synced to your account')
    } catch { detachRemote('Could not reach the server. Saved in this browser.') }
  })
  return { signIn: async () => { await signInWithPopup(auth, new GoogleAuthProvider()) }, signOut: () => signOut(auth) }
}
