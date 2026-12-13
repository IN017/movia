import { useEffect, useState } from 'react'
import { Heart, MessageCircle, Send, Trophy, Users } from 'lucide-react'
import { Avatar, Badge, Button, Card, Chip, EmptyState, ErrorState, Img, PageHeader, ProgressBar, Segmented, Skeleton, Textarea } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { useResource } from '../hooks/useResource'
import { useToast } from '../hooks/useToast'
import { cn } from '../lib/utils'
import type { Post } from '../data/seed'
import { api } from '../services/api'

const KINDS: Post['kind'][] = ['Conquista', 'Treino', 'Refeição', 'Dica']
export default function Community() {
  const { user } = useAuth()
  const toast = useToast()
  const posts = useResource('posts'), challenges = useResource('challenges')
  const [tab, setTab] = useState<'feed' | 'desafios'>('feed')
  const [text, setText] = useState('')
  const [kind, setKind] = useState<Post['kind']>('Conquista')
  const [err, setErr] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [comment, setComment] = useState('')
  const [board, setBoard] = useState<Array<{ name: string; points: number; me: boolean }>>([])
  useEffect(() => { void api.leaderboard().then(setBoard).catch(() => setBoard([])) }, [])

  const error = posts.error || challenges.error
  if (error) return <ErrorState message={error} onRetry={() => { posts.reload(); challenges.reload() }} />
  if (!posts.data || !challenges.data || !user)
    return <div className="space-y-4" aria-busy="true"><Skeleton className="h-12 w-72" /><Skeleton className="h-40" /><Skeleton className="h-64" /></div>

  const publish = async () => {
    if (text.trim().length < 5) return setErr('Escreve pelo menos 5 caracteres.')
    setErr('')
    try {
      await api.publishPost(kind, text.trim())
      setText('')
      posts.reload()
      toast('Publicação partilhada com a comunidade!')
    } catch (er) {
      setErr((er as Error).message)
    }
  }
  const like = async (id: string) => {
    await api.togglePostLike(id)
    posts.reload()
  }
  const sendComment = async (id: string) => {
    if (!comment.trim()) return
    try {
      await api.commentPost(id, comment.trim())
      setComment('')
      posts.reload()
    } catch (er) {
      setErr((er as Error).message)
    }
  }
  const toggleJoin = async (id: string) => {
    const c = challenges.data!.find((x) => x.id === id)!
    await api.toggleChallenge(id)
    challenges.reload()
    toast(c.joined ? 'Saíste do desafio.' : `Entraste em “${c.title}”! Boa sorte 💪`, c.joined ? 'info' : 'success')
  }
  const encourage = (name: string) => toast(`Incentivo enviado a ${name.split(' ')[0]}! 👏`)

  return (
    <div>
      <PageHeader title="Comunidade" subtitle="Partilha conquistas, entra em desafios e motiva outros praticantes." />
      <Segmented value={tab} onChange={setTab} className="mb-6" options={[{ value: 'feed', label: 'Publicações' }, { value: 'desafios', label: 'Desafios' }]} />

      {tab === 'feed' ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Card>
              <div className="flex gap-3">
                <Avatar name={user.name} size={44} />
                <div className="flex-1">
                  <Textarea label="Partilha com a comunidade" value={text} error={err} onChange={(e) => setText(e.target.value)} placeholder="Que conquista tiveste hoje?" maxLength={280} />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">{KINDS.map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{k}</Chip>)}</div>
                    <div className="flex items-center gap-3"><span className="text-xs text-mute">{text.length}/280</span><Button onClick={publish}><Send className="h-4 w-4" />Publicar</Button></div>
                  </div>
                </div>
              </div>
            </Card>

            {posts.data.length === 0 ? <EmptyState title="Ainda não há publicações" text="Sê o primeiro a partilhar." /> : posts.data.map((p) => (
              <Card key={p.id} className="!p-0 overflow-hidden">
                <div className="p-5">
                  <div className="flex items-center gap-3">
                    <Avatar name={p.author} size={42} />
                    <div className="flex-1"><p className="font-bold">{p.author}</p><p className="text-xs text-mute">{p.role} · {p.time}</p></div>
                    <Badge tone={p.kind === 'Conquista' ? 'lime' : 'gray'}>{p.kind}</Badge>
                  </div>
                  <p className="mt-4 leading-relaxed">{p.text}</p>
                </div>
                {p.image && <Img src={p.image} alt={`Imagem da publicação de ${p.author}`} className="aspect-[16/9] w-full" />}
                <div className="flex items-center gap-1 border-t border-line px-3 py-2">
                  <button onClick={() => like(p.id)} aria-pressed={p.liked} className={cn('flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors hover:bg-white/5', p.liked ? 'text-lime' : 'text-mute')}><Heart className={cn('h-4 w-4', p.liked && 'fill-current')} />{p.likes}</button>
                  <button onClick={() => { setOpen(open === p.id ? null : p.id); setComment('') }} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-mute hover:bg-white/5"><MessageCircle className="h-4 w-4" />{p.comments.length}</button>
                  {p.author !== user.name && <button onClick={() => encourage(p.author)} className="ml-auto rounded-lg px-3 py-2 text-sm font-semibold text-mute hover:bg-white/5 hover:text-lime">👏 Incentivar</button>}
                </div>
                {open === p.id && (
                  <div className="animate-fadeUp space-y-3 border-t border-line bg-ink/50 p-4">
                    {p.comments.map((c) => <div key={c.id} className="flex gap-3"><Avatar name={c.author} size={30} /><div className="rounded-2xl bg-surface2 px-3.5 py-2 text-sm"><b>{c.author}</b><p className="text-neutral-300">{c.text}</p></div></div>)}
                    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); sendComment(p.id) }}>
                      <input aria-label="Escrever comentário" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Escreve um comentário…" className="h-11 flex-1 rounded-xl border border-line bg-ink px-4 text-sm focus:border-lime focus:outline-none" />
                      <Button type="submit" size="sm" className="h-11" aria-label="Enviar comentário"><Send className="h-4 w-4" /></Button>
                    </form>
                  </div>
                )}
              </Card>
            ))}
          </div>

          <aside className="space-y-6">
            <Card>
              <h2 className="mb-4 flex items-center gap-2 font-bold"><Trophy className="h-5 w-5 text-lime" />Ranking da semana</h2>
              <ol className="space-y-3">
                {board.length === 0 ? (
                  <li className="text-sm text-mute">Ainda não há actividade suficiente para o ranking.</li>
                ) : board.map((row, i) => (
                  <li key={`${row.name}-${i}`} className="flex items-center gap-3"><span className={cn('flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold', i === 0 ? 'bg-lime text-ink' : 'bg-surface2 text-mute')}>{i + 1}</span><Avatar name={row.name} size={32} /><span className="flex-1 truncate text-sm font-semibold">{row.me ? 'Tu' : row.name}</span><span className="text-sm font-bold text-lime">{row.points}</span></li>
                ))}
              </ol>
            </Card>
          </aside>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {challenges.data.map((c) => (
            <Card key={c.id} hover className="overflow-hidden !p-0">
              <div className="relative h-40"><Img src={c.image} alt="" className="h-full w-full" /><div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />{c.joined && <Badge className="absolute right-3 top-3">A participar</Badge>}</div>
              <div className="p-5">
                <h3 className="text-lg font-extrabold">{c.title}</h3>
                <p className="mt-1 text-sm text-mute">{c.desc}</p>
                <p className="mt-3 flex items-center gap-2 text-xs text-mute"><Users className="h-4 w-4" />{c.participants.toLocaleString('pt-PT')} participantes · {c.days} dias</p>
                {c.joined && <div className="mt-4"><div className="mb-1.5 flex justify-between text-xs"><span className="font-semibold">Progresso</span><span className="text-mute">Dia {c.progress} de {c.days}</span></div><ProgressBar value={c.progress} max={c.days} label={c.title} /></div>}
                <Button className="mt-5" full variant={c.joined ? 'outline' : 'primary'} onClick={() => toggleJoin(c.id)}>{c.joined ? 'Sair do desafio' : 'Participar'}</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
