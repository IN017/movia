import { http } from './http'

export type AdminRole = 'user' | 'coach' | 'admin'
export type AdminUser = { id: number; name: string; email: string; role: AdminRole; createdAt: string }
export type Page<T> = { items: T[]; page: number; pageSize: number; total: number; totalPages: number }
export type AdminStats = { users: number; new7: number; new30: number; workouts: number; posts: number; unreadMessages: number; registrations: { date: string; count: number }[] }
export type AdminPost = { id: number; kind: string; text: string; createdAt: string; author: { id: number; name: string; email: string }; comments: { id: number; text: string; createdAt: string }[] }
export type AdminMessage = { id: number; name: string; email: string; message: string; isRead: boolean; createdAt: string }
export type CatalogItem = Record<string, string | number | null> & { id: number }

export const adminApi = {
  stats: () => http<AdminStats>('/api/admin/stats'),
  users: (params: { page: number; pageSize: number; q?: string; role?: AdminRole }) => {
    const query = new URLSearchParams({ page: String(params.page), pageSize: String(params.pageSize) })
    if (params.q) query.set('q', params.q)
    if (params.role) query.set('role', params.role)
    return http<Page<AdminUser>>(`/api/admin/users?${query}`)
  },
  updateUser: (id: number, data: Partial<Pick<AdminUser, 'name' | 'role'>>) => http<AdminUser>(`/api/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteUser: (id: number) => http<void>(`/api/admin/users/${id}`, { method: 'DELETE' }),
  catalog: (kind: 'plans' | 'foods' | 'tips' | 'challenges') => http<any[]>(`/api/admin/${kind}`),
  createCatalog: (kind: 'plans' | 'foods' | 'tips' | 'challenges', data: Record<string, unknown>) => http<CatalogItem>(`/api/admin/${kind}`, { method: 'POST', body: JSON.stringify(data) }),
  updateCatalog: (kind: 'plans' | 'foods' | 'tips' | 'challenges', id: number, data: Record<string, unknown>) => http<CatalogItem>(`/api/admin/${kind}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCatalog: (kind: 'plans' | 'foods' | 'tips' | 'challenges', id: number) => http<void>(`/api/admin/${kind}/${id}`, { method: 'DELETE' }),
  createExercise: (planId: number, data: Record<string, unknown>) => http<CatalogItem>(`/api/admin/plans/${planId}/exercises`, { method: 'POST', body: JSON.stringify(data) }),
  updateExercise: (id: number, data: Record<string, unknown>) => http<CatalogItem>(`/api/admin/exercises/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteExercise: (id: number) => http<void>(`/api/admin/exercises/${id}`, { method: 'DELETE' }),
  posts: (page = 1) => http<Page<AdminPost>>(`/api/admin/posts?page=${page}&pageSize=20`),
  deletePost: (id: number) => http<void>(`/api/admin/posts/${id}`, { method: 'DELETE' }),
  deleteComment: (id: number) => http<void>(`/api/admin/comments/${id}`, { method: 'DELETE' }),
  messages: (page = 1, read?: boolean) => {
    const query = new URLSearchParams({ page: String(page), pageSize: '20' })
    if (read !== undefined) query.set('read', String(read))
    return http<Page<AdminMessage>>(`/api/admin/messages?${query}`)
  },
  markMessage: (id: number, isRead: boolean) => http<AdminMessage>(`/api/admin/messages/${id}`, { method: 'PATCH', body: JSON.stringify({ isRead }) }),
  deleteMessage: (id: number) => http<void>(`/api/admin/messages/${id}`, { method: 'DELETE' }),
}
