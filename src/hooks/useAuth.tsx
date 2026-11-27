import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { DEMO_EMAIL, DEMO_PASSWORD, storage } from '../services/api'
import { seed, type Profile } from '../data/seed'
import { today } from '../lib/utils'

type Session = { email: string; name: string }
type StoredUser = { email: string; password: string; name: string }
export type RegisterData = { name: string; email: string; phone: string; birth: string; gender: string; password: string }

type AuthCtx = {
  user: Session | null
  login: (email: string, password: string, remember: boolean) => Promise<void>
  loginDemo: () => Promise<void>
  register: (d: RegisterData) => Promise<void>
  logout: () => void
  setName: (n: string) => void
}
const Ctx = createContext<AuthCtx>(null!)
const SESSION = 'movia:session'
const USERS = 'movia:users'
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function readSession(): Session | null {
  try { return JSON.parse(sessionStorage.getItem(SESSION) ?? localStorage.getItem(SESSION) ?? 'null') } catch { return null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Session | null>(readSession)

  const start = useCallback((s: Session, remember: boolean) => {
    sessionStorage.removeItem(SESSION); localStorage.removeItem(SESSION)
    const store = remember ? localStorage : sessionStorage
    store.setItem(SESSION, JSON.stringify(s))
    setUser(s)
  }, [])

  const value = useMemo<AuthCtx>(() => ({
    user,
    async login(email, password, remember) {
      await wait(900)
      const mail = email.trim().toLowerCase()
      if (mail === DEMO_EMAIL && password === DEMO_PASSWORD) return start({ email: mail, name: 'Carlos Mendes' }, remember)
      const u = (storage.read<StoredUser[]>(USERS) ?? []).find((x) => x.email === mail)
      if (!u || u.password !== password) throw new Error('E-mail ou palavra-passe incorrectos.')
      start({ email: u.email, name: u.name }, remember)
    },
    async loginDemo() {
      await wait(700)
      start({ email: DEMO_EMAIL, name: 'Carlos Mendes' }, true)
    },
    async register(d) {
      await wait(1000)
      const mail = d.email.trim().toLowerCase()
      const users = storage.read<StoredUser[]>(USERS) ?? []
      if (mail === DEMO_EMAIL || users.some((u) => u.email === mail)) throw new Error('Já existe uma conta com este e-mail.')
      // DEMO: palavra-passe guardada em claro apenas para a demonstração. Com API real, o hash é feito no servidor.
      users.push({ email: mail, password: d.password, name: d.name.trim() })
      storage.write(USERS, users)
      const profile: Profile = { ...seed('profile', false), name: d.name.trim(), email: mail, phone: d.phone, birth: d.birth, gender: d.gender, memberSince: today() }
      storage.write(`movia:${mail}:profile`, profile)
      start({ email: mail, name: d.name.trim() }, true)
    },
    logout() { sessionStorage.removeItem(SESSION); localStorage.removeItem(SESSION); setUser(null) },
    setName(name) {
      setUser((u) => {
        if (!u) return u
        const s = { ...u, name }
        const st = sessionStorage.getItem(SESSION) ? sessionStorage : localStorage
        st.setItem(SESSION, JSON.stringify(s))
        return s
      })
    },
  }), [user, start])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)
