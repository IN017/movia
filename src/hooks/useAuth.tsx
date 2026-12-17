import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../services/api'
import { clearToken, getToken, setToken } from '../services/http'
import { http } from '../services/http'
import { api } from '../services/api'

export type Session = { id?: number; email: string; name: string; role?: 'user' | 'coach' | 'admin' }
export type RegisterData = { name: string; email: string; phone: string; birth: string; gender: string; password: string }

type AuthCtx = {
  user: Session | null
  login: (email: string, password: string, remember: boolean) => Promise<void>
  loginDemo: () => Promise<void>
  register: (d: RegisterData) => Promise<void>
  logout: () => void
  setName: (n: string) => void
  forgotPassword: (email: string) => Promise<void>
}
const Ctx = createContext<AuthCtx>(null!)
const SESSION = 'movia:session'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Session | null>(() => {
    try { return JSON.parse(sessionStorage.getItem(SESSION) ?? localStorage.getItem(SESSION) ?? 'null') } catch { return null }
  })

  const start = useCallback((s: Session, remember: boolean) => {
    sessionStorage.removeItem(SESSION); localStorage.removeItem(SESSION)
    const store = remember ? localStorage : sessionStorage
    store.setItem(SESSION, JSON.stringify(s))
    setUser(s)
  }, [])

  useEffect(() => {
    const logout = () => { setUser(null); sessionStorage.removeItem(SESSION); localStorage.removeItem(SESSION) }
    window.addEventListener('movia:logout', logout)
    if (getToken() && (!user || !user.role)) {
      http<{ user: Session }>('/api/auth/me').then((data) => start(data.user, !!localStorage.getItem('movia:token'))).catch(logout)
    }
    return () => window.removeEventListener('movia:logout', logout)
  }, [start, user])

  const value = useMemo<AuthCtx>(() => ({
    user,
    async login(email, password, remember) {
      const mail = email.trim().toLowerCase()
      const result = await http<{ token: string; user: Session }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: mail, password }) })
      setToken(result.token, remember)
      start({ id: result.user.id, email: result.user.email, name: result.user.name, role: result.user.role }, remember)
    },
    async loginDemo() {
      const result = await http<{ token: string; user: Session }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: DEMO_EMAIL, password: DEMO_PASSWORD }) })
      setToken(result.token, true)
      start({ id: result.user.id, email: result.user.email, name: result.user.name, role: result.user.role }, true)
    },
    async register(d) {
      const result = await http<{ token: string; user: Session }>('/api/auth/register', { method: 'POST', body: JSON.stringify(d) })
      setToken(result.token, true)
      start({ id: result.user.id, email: result.user.email, name: result.user.name, role: result.user.role }, true)
    },
    logout() { clearToken(); sessionStorage.removeItem(SESSION); localStorage.removeItem(SESSION); setUser(null) },
    setName(name) {
      setUser((u) => {
        if (!u) return u
        const s = { ...u, name }
        const st = sessionStorage.getItem(SESSION) ? sessionStorage : localStorage
        st.setItem(SESSION, JSON.stringify(s))
        return s
      })
    },
    async forgotPassword(email) {
      await api.forgotPassword(email)
    },
  }), [user, start])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)
