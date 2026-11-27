/**
 * Camada de serviços da MOVIA.
 * Hoje persiste em localStorage com latência simulada; cada função tem a forma
 * de uma chamada HTTP (get/set por recurso), pelo que basta substituir o corpo
 * por `fetch('/api/...')` para integrar uma API real e uma base de dados.
 */
import { seed, type Key, type Store } from '../data/seed'
import { today } from '../lib/utils'

export const DEMO_EMAIL = 'demo@movia.ao'
export const DEMO_PASSWORD = 'movia123'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const k = (user: string, key: string) => `movia:${user}:${key}`

export const storage = {
  read<T>(key: string): T | null { try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : null } catch { return null } },
  write(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* quota */ } },
  remove(key: string) { try { localStorage.removeItem(key) } catch { /* noop */ } },
}

/** Recursos diários repõem-se automaticamente quando muda o dia. */
function normalize<K extends Key>(key: K, value: Store[K], demo: boolean): Store[K] {
  if (key === 'water' && (value as Store['water']).date !== today()) return { date: today(), glasses: 0 } as Store[K]
  if (key === 'nutrition' && (value as Store['nutrition']).date !== today()) return seed('nutrition', false) as Store[K]
  if (key === 'routine') {
    const r = value as Store['routine']
    if (r.date !== today()) {
      const done = r.items.filter((i) => i.done).length / Math.max(1, r.items.length)
      return { date: today(), history: { ...r.history, [r.date]: Math.round(done * 100) / 100 }, items: r.items.map((i) => ({ ...i, done: false })) } as Store[K]
    }
  }
  void demo
  return value
}

export const api = {
  async get<K extends Key>(key: K, user: string): Promise<Store[K]> {
    await wait(260 + Math.random() * 280)
    const stored = storage.read<Store[K]>(k(user, key))
    return normalize(key, stored ?? seed(key, user === DEMO_EMAIL), user === DEMO_EMAIL)
  },
  async set<K extends Key>(key: K, user: string, value: Store[K]): Promise<void> {
    storage.write(k(user, key), value)
  },
  async reset(user: string) {
    Object.keys(localStorage).filter((x) => x.startsWith(`movia:${user}:`)).forEach((x) => localStorage.removeItem(x))
  },
}
