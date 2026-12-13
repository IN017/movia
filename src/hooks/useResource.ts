import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../services/api'
import type { Key, Store } from '../data/seed'
import { useAuth } from './useAuth'

/**
 * Carrega um recurso (com estados de loading/erro) e permite actualizações
 * optimistas que são persistidas pela camada de serviços.
 */
export function useResource<K extends Key>(key: K) {
  const { user } = useAuth()
  const email = user?.email ?? ''
  const [data, setData] = useState<Store[K] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const ref = useRef<Store[K] | null>(null)

  const load = useCallback(() => {
    let alive = true
    setLoading(true); setError(null)
    api.get(key, email)
      .then((d) => { if (alive) { ref.current = d; setData(d); setLoading(false) } })
      .catch((e: Error) => { if (alive) { setError(e.message || 'Erro de rede'); setLoading(false) } })
    return () => { alive = false }
  }, [key, email])

  useEffect(() => load(), [load])

  const update = useCallback((fn: (d: Store[K]) => Store[K]) => {
    if (!ref.current) return
    const previous = ref.current
    const next = fn(ref.current)
    ref.current = next
    setData(next)
    void api.set(key, email, next).catch((e: Error) => {
      ref.current = previous
      setData(previous)
      setError(e.message || 'Não foi possível guardar a alteração.')
      load()
    })
  }, [key, email, load])

  return { data, loading, error, reload: load, update }
}
