export class ApiError extends Error {
  status: number
  details?: Array<{ field: string; message: string }>

  constructor(status: number, message: string, details?: Array<{ field: string; message: string }>) {
    super(message)
    this.status = status
    this.details = details
  }
}

export const TOKEN_KEY = 'movia:token'

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string, remember: boolean) {
  sessionStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(TOKEN_KEY)
  ;(remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token)
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(TOKEN_KEY)
  window.dispatchEvent(new Event('movia:logout'))
}

export async function http<T>(path: string, options: RequestInit = {}): Promise<T> {
  const base = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
  const token = getToken()
  const headers = new Headers(options.headers)
  if (options.body) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${base}${path}`, { ...options, headers })
  let body: any = null
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (response.status === 401) {
    clearToken()
  }
  if (!response.ok) {
    throw new ApiError(response.status, body?.error?.message ?? 'Erro de comunicação com o servidor.', body?.error?.details)
  }
  return body as T
}
