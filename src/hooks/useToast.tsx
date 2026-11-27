import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { CheckCircle2, AlertCircle, Info } from 'lucide-react'
import { cn } from '../lib/utils'

type Tone = 'success' | 'error' | 'info'
type T = { id: number; msg: string; tone: Tone }
const Ctx = createContext<(msg: string, tone?: Tone) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<T[]>([])
  const push = useCallback((msg: string, tone: Tone = 'success') => {
    const id = Date.now() + Math.random()
    setItems((p) => [...p, { id, msg, tone }])
    setTimeout(() => setItems((p) => p.filter((x) => x.id !== id)), 3200)
  }, [])
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite">
        {items.map((t) => {
          const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'error' ? AlertCircle : Info
          return (
            <div key={t.id} className={cn('animate-fadeUp pointer-events-auto flex items-center gap-2.5 rounded-xl border bg-surface px-4 py-3 text-sm font-semibold shadow-2xl',
              t.tone === 'success' ? 'border-lime/40' : t.tone === 'error' ? 'border-red-500/50' : 'border-line')}>
              <Icon className={cn('h-4 w-4', t.tone === 'success' ? 'text-lime' : t.tone === 'error' ? 'text-red-400' : 'text-mute')} />{t.msg}
            </div>
          )
        })}
      </div>
    </Ctx.Provider>
  )
}
export const useToast = () => useContext(Ctx)
