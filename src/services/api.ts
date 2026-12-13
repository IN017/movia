import type { Key, Store } from '../data/seed'
import { http, setToken } from './http'

export const DEMO_EMAIL = 'demo@movia.ao'
export const DEMO_PASSWORD = 'movia123'

export const storage = {
  read<T>(key: string): T | null { try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : null } catch { return null } },
  write(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* quota */ } },
  remove(key: string) { try { localStorage.removeItem(key) } catch { /* noop */ } },
}

export const api = {
  async get<K extends Key>(key: K, _user?: string): Promise<Store[K]> {
    if (['plans', 'foods', 'tips', 'schedule'].includes(key)) return http<Store[K]>(`/api/${key}`)
    if (key === 'posts') return http<Store[K]>('/api/posts')
    if (key === 'challenges') return http<Store[K]>('/api/challenges')
    return http<Store[K]>(`/api/me/${key}`)
  },
  async set<K extends Key>(key: K, _user: string, value: Store[K]): Promise<void> {
    await http<void>(`/api/me/${key}`, { method: 'PUT', body: JSON.stringify(value) })
  },
  async reset() {
    const result = await http<{ token: string }>('/api/me/reset', { method: 'POST' })
    setToken(result.token, true)
  },
  async removeAccount() { await http('/api/me', { method: 'DELETE' }) },
  async publishPost(kind: Store['posts'][number]['kind'], text: string) {
    return http<Store['posts'][number]>('/api/posts', { method: 'POST', body: JSON.stringify({ kind, text }) })
  },
  async togglePostLike(id: string) {
    return http<Store['posts'][number]>(`/api/posts/${id}/like`, { method: 'POST' })
  },
  async commentPost(id: string, text: string) {
    return http<Store['posts'][number]>(`/api/posts/${id}/comments`, { method: 'POST', body: JSON.stringify({ text }) })
  },
  async toggleChallenge(id: string) {
    return http<Store['challenges'][number]>(`/api/challenges/${id}/join`, { method: 'POST' })
  },
  async leaderboard() {
    return http<Array<{ name: string; points: number; me: boolean }>>('/api/leaderboard')
  },
  async contact(name: string, email: string, message: string) {
    return http<{ ok: boolean }>('/api/contact', { method: 'POST', body: JSON.stringify({ name, email, message }) })
  },
  async forgotPassword(email: string) {
    return http<{ ok: boolean }>('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) })
  },
  async changePassword(currentPassword: string, newPassword: string) {
    return http<{ ok: boolean }>('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) })
  },
}
