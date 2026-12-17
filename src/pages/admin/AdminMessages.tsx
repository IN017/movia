import { useEffect, useState } from 'react'
import { Mail, MailOpen, Trash2 } from 'lucide-react'
import { Badge, Button, EmptyState, ErrorState, PageHeader, Select, Skeleton } from '../../components/ui'
import { adminApi, type AdminMessage, type Page } from '../../services/admin'

export default function AdminMessages() {
  const [data, setData] = useState<Page<AdminMessage> | null>(null)
  const [readFilter, setReadFilter] = useState('')
  const [page, setPage] = useState(1)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<number | null>(null)
  const load = () => { setError(''); adminApi.messages(page, readFilter === '' ? undefined : readFilter === 'true').then(setData).catch((e) => setError(e.message)) }
  useEffect(load, [page, readFilter])
  const mark = async (message: AdminMessage) => { setBusy(message.id); try { await adminApi.markMessage(message.id, !message.isRead); load() } catch (e) { setError((e as Error).message) } finally { setBusy(null) } }
  const remove = async (message: AdminMessage) => {
    if (!window.confirm(`Eliminar a mensagem de ${message.name}? Esta ação não pode ser anulada.`)) return
    setBusy(message.id)
    try {
      await adminApi.deleteMessage(message.id)
      if (data?.items.length === 1 && page > 1) setPage((current) => current - 1)
      else load()
    } catch (e) { setError((e as Error).message) } finally { setBusy(null) }
  }
  return <>
    <PageHeader title="Mensagens" subtitle="Mensagens enviadas pelo formulário de contacto." />
    <div className="mb-5 max-w-xs"><Select label="Estado" value={readFilter} onChange={(e) => { setReadFilter(e.target.value); setPage(1) }}><option value="">Todas</option><option value="false">Por ler</option><option value="true">Lidas</option></Select></div>
    {error && <div className="mb-4"><ErrorState message={error} onRetry={load} /></div>}
    {!data ? <Skeleton className="h-64" /> : !data.items.length ? <EmptyState title="Sem mensagens" text="Não há mensagens com este estado." /> : <><div className="space-y-3">{data.items.map((message) => <article key={message.id} className="rounded-2xl border border-line bg-surface p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2"><h2 className="font-bold">{message.name}</h2><Badge tone={message.isRead ? 'gray' : 'amber'}>{message.isRead ? 'Lida' : 'Por ler'}</Badge></div><a className="mt-1 block text-sm text-lime hover:underline" href={`mailto:${message.email}`}>{message.email}</a></div><span className="text-xs text-mute">{new Date(message.createdAt).toLocaleString('pt-PT')}</span></div><p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-neutral-200">{message.message}</p><div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" size="sm" disabled={busy === message.id} onClick={() => mark(message)}>{message.isRead ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}{message.isRead ? 'Marcar como por ler' : 'Marcar como lida'}</Button><Button variant="danger" size="sm" disabled={busy === message.id} onClick={() => remove(message)}><Trash2 className="h-4 w-4" />Eliminar</Button></div></article>)}</div><div className="mt-4 flex items-center justify-between text-sm text-mute"><span>{data.total} mensagens · página {page} de {Math.max(1, data.totalPages)}</span><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Anterior</Button><Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Seguinte</Button></div></div></>}
  </>
}
