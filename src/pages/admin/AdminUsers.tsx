import { useEffect, useState } from 'react'
import { Search, Trash2 } from 'lucide-react'
import { Badge, Button, EmptyState, ErrorState, Input, PageHeader, Select, Skeleton } from '../../components/ui'
import { adminApi, type AdminRole, type AdminUser, type Page } from '../../services/admin'
import { useAuth } from '../../hooks/useAuth'

export default function AdminUsers() {
  const { user: me } = useAuth()
  const [data, setData] = useState<Page<AdminUser> | null>(null)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [role, setRole] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<number | null>(null)
  const load = () => { setError(''); adminApi.users({ page, pageSize: 20, q: q.trim() || undefined, role: (role || undefined) as AdminRole | undefined }).then(setData).catch((e) => setError(e.message)) }
  useEffect(load, [page, role])
  const changeRole = async (id: number, next: AdminRole) => { setBusy(id); try { await adminApi.updateUser(id, { role: next }); load() } catch (e) { setError((e as Error).message) } finally { setBusy(null) } }
  const remove = async (row: AdminUser) => { if (!window.confirm(`Eliminar a conta de ${row.name}? Esta ação não pode ser anulada.`)) return; setBusy(row.id); try { await adminApi.deleteUser(row.id); load() } catch (e) { setError((e as Error).message) } finally { setBusy(null) } }
  return <>
    <PageHeader title="Utilizadores" subtitle="Pesquisa e gere as contas e os respetivos papéis." />
    <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_220px_auto]"><Input label="Pesquisar" placeholder="Nome ou e-mail" value={q} icon={<Search className="h-4 w-4" />} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (setPage(1), load())} /><Select label="Papel" value={role} onChange={(e) => { setRole(e.target.value); setPage(1) }}><option value="">Todos</option><option value="user">Utilizador</option><option value="coach">Coach</option><option value="admin">Administrador</option></Select><div className="flex items-end"><Button variant="outline" onClick={() => { setPage(1); load() }}>Pesquisar</Button></div></div>
    {error && <div className="mb-4"><ErrorState message={error} onRetry={load} /></div>}
    {!data ? <Skeleton className="h-64" /> : data.items.length === 0 ? <EmptyState title="Nenhum utilizador encontrado" text="Altera os filtros e tenta novamente." /> : <div className="overflow-hidden rounded-2xl border border-line"><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-surface2 text-xs uppercase tracking-wide text-mute"><tr><th className="px-4 py-3">Utilizador</th><th className="px-4 py-3">Registo</th><th className="px-4 py-3">Papel</th><th className="px-4 py-3 text-right">Ações</th></tr></thead><tbody className="divide-y divide-line">{data.items.map((row) => <tr key={row.id} className="bg-surface/50"><td className="px-4 py-4"><p className="font-bold">{row.name}</p><p className="mt-1 text-xs text-mute">{row.email}</p></td><td className="px-4 py-4 text-mute">{new Date(row.createdAt).toLocaleDateString('pt-PT')}</td><td className="px-4 py-4"><div className="flex items-center gap-2"><Badge tone={row.role === 'admin' ? 'lime' : row.role === 'coach' ? 'blue' : 'gray'}>{row.role}</Badge><select aria-label={`Papel de ${row.name}`} disabled={busy === row.id || row.id === me?.id} value={row.role} onChange={(e) => changeRole(row.id, e.target.value as AdminRole)} className="rounded-lg border border-line bg-ink px-2 py-1 text-xs"><option value="user">Utilizador</option><option value="coach">Coach</option><option value="admin">Administrador</option></select></div></td><td className="px-4 py-4 text-right"><Button variant="danger" size="sm" disabled={busy === row.id || row.id === me?.id} onClick={() => remove(row)}><Trash2 className="h-4 w-4" />Eliminar</Button></td></tr>)}</tbody></table></div><div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-mute"><span>{data.total} utilizadores · página {data.page} de {Math.max(1, data.totalPages)}</span><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Anterior</Button><Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Seguinte</Button></div></div></div>}
  </>
}
