import { Bell, CheckCheck, Dumbbell, Trophy, Users, Droplets } from 'lucide-react'
import { Button, Card, EmptyState, ErrorState, PageHeader, Skeleton } from '../components/ui'
import { useResource } from '../hooks/useResource'
import { cn } from '../lib/utils'

const ICONS = { treino: Dumbbell, comunidade: Users, conquista: Trophy, lembrete: Droplets }

export default function Notifications() {
  const { data, loading, error, reload, update } = useResource('notifications')
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (loading || !data) return <div className="space-y-3" aria-busy="true"><Skeleton className="h-12 w-72" />{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>
  const unread = data.filter((n) => !n.read).length
  return (
    <div>
      <PageHeader title="Notificações" subtitle={unread ? `${unread} por ler` : 'Estás em dia!'}
        action={<Button variant="outline" disabled={!unread} onClick={() => update((l) => l.map((n) => ({ ...n, read: true })))}><CheckCheck className="h-4 w-4" />Marcar todas como lidas</Button>} />
      {data.length === 0 ? <EmptyState title="Sem notificações" text="Quando houver novidades, aparecem aqui." /> : (
        <div className="space-y-3">
          {data.map((n) => {
            const Icon = ICONS[n.kind] ?? Bell
            return (
              <Card key={n.id} className={cn('!p-0', !n.read && 'border-lime/30')}>
                <button onClick={() => update((l) => l.map((x) => (x.id === n.id ? { ...x, read: true } : x)))} className="flex w-full items-start gap-4 p-4 text-left">
                  <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', n.read ? 'bg-surface2 text-mute' : 'bg-lime/15 text-lime')}><Icon className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1"><span className={cn('block font-bold', n.read && 'text-neutral-300')}>{n.title}</span><span className="mt-0.5 block text-sm text-mute">{n.text}</span><span className="mt-1.5 block text-xs text-neutral-500">{n.time}</span></span>
                  {!n.read && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-lime" aria-label="Por ler" />}
                </button>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
