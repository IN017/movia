import { useEffect, useState } from 'react'
import { MessageSquare, Trash2 } from 'lucide-react'
import { Badge, Button, EmptyState, ErrorState, PageHeader, Skeleton } from '../../components/ui'
import { adminApi, type AdminPost, type Page } from '../../services/admin'

export default function AdminCommunity() {
  const [data, setData] = useState<Page<AdminPost> | null>(null)
  const [page, setPage] = useState(1)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const load = () => { setError(''); adminApi.posts(page).then(setData).catch((e) => setError(e.message)) }
  useEffect(load, [page])
  const removePost = async (post: AdminPost) => { if (!window.confirm(`Eliminar a publicação de ${post.author.name}?`)) return; setBusy(`post-${post.id}`); try { await adminApi.deletePost(post.id); load() } catch (e) { setError((e as Error).message) } finally { setBusy(null) } }
  const removeComment = async (id: number) => { if (!window.confirm('Eliminar este comentário?')) return; setBusy(`comment-${id}`); try { await adminApi.deleteComment(id); load() } catch (e) { setError((e as Error).message) } finally { setBusy(null) } }
  return <>
    <PageHeader title="Comunidade" subtitle="Modera publicações e comentários partilhados pelos utilizadores." />
    {error && <div className="mb-4"><ErrorState message={error} onRetry={load} /></div>}
    {!data ? <Skeleton className="h-64" /> : !data.items.length ? <EmptyState title="Sem publicações" text="As publicações da comunidade aparecerão aqui." /> : <><div className="space-y-4">{data.items.map((post) => <article key={post.id} className="rounded-2xl border border-line bg-surface p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold">{post.author.name}</p><p className="text-xs text-mute">{post.author.email} · {new Date(post.createdAt).toLocaleString('pt-PT')}</p></div><Badge>{post.kind}</Badge></div><p className="my-4 whitespace-pre-wrap text-sm leading-6">{post.text}</p><Button variant="danger" size="sm" disabled={busy === `post-${post.id}`} onClick={() => removePost(post)}><Trash2 className="h-4 w-4" />Eliminar publicação</Button>{!!post.comments.length && <div className="mt-4 space-y-2 border-t border-line pt-4"><p className="flex items-center gap-2 text-xs font-bold uppercase text-mute"><MessageSquare className="h-4 w-4" />{post.comments.length} comentários</p>{post.comments.map((comment) => <div key={comment.id} className="flex items-start justify-between gap-3 rounded-xl bg-ink p-3"><p className="text-sm">{comment.text}</p><Button variant="ghost" size="sm" disabled={busy === `comment-${comment.id}`} onClick={() => removeComment(comment.id)} aria-label="Eliminar comentário"><Trash2 className="h-4 w-4 text-red-400" /></Button></div>)}</div>}</article>)}</div><div className="mt-4 flex items-center justify-between text-sm text-mute"><span>{data.total} publicações · página {page} de {Math.max(1, data.totalPages)}</span><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Anterior</Button><Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Seguinte</Button></div></div></>}
  </>
}
