import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Dumbbell, Flame, MapPin, Pencil, Settings, Target, Trophy } from 'lucide-react'
import { Avatar, Badge, Button, Card, Chip, EmptyState, ErrorState, Input, Modal, PageHeader, SectionTitle, Select, Skeleton, Textarea } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { useResource } from '../hooks/useResource'
import { useToast } from '../hooks/useToast'
import { streak } from '../lib/calc'
import { fmtDate, phoneOk } from '../lib/utils'

const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
const GOALS = ['Ganhar massa muscular', 'Perder peso', 'Melhorar a condição física', 'Manter a saúde', 'Aumentar a resistência']

const age = (b: string) => (b ? Math.floor((Date.now() - new Date(b).getTime()) / 31557600000) : null)

export default function Profile() {
  const { setName } = useAuth()
  const toast = useToast()
  const profile = useResource('profile'), history = useResource('history'), activity = useResource('activity'), ach = useResource('achievements'), weight = useResource('weight')
  const [edit, setEdit] = useState(false)
  const [f, setF] = useState<NonNullable<typeof profile.data> | null>(null)
  const [err, setErr] = useState<Record<string, string>>({})

  const all = [profile, history, activity, ach, weight]
  const error = all.find((r) => r.error)?.error
  if (error) return <ErrorState message={error} onRetry={() => all.forEach((r) => r.reload())} />
  if (!profile.data || !history.data || !activity.data || !ach.data || !weight.data)
    return <div className="space-y-5" aria-busy="true"><Skeleton className="h-44" /><div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-44" />)}</div></div>

  const p = profile.data
  const hist = history.data
  const totalMin = hist.reduce((s, h) => s + h.duration, 0)
  const wDelta = weight.data.length > 1 ? weight.data.at(-1)!.kg - weight.data[0].kg : null

  const open = () => { setF({ ...p }); setErr({}); setEdit(true) }
  const save = () => {
    if (!f) return
    const x: Record<string, string> = {}
    if (f.name.trim().split(/\s+/).length < 2) x.name = 'Indica nome e apelido.'
    if (f.phone && !phoneOk(f.phone)) x.phone = 'Número inválido.'
    if (f.days.length === 0) x.days = 'Escolhe pelo menos um dia.'
    setErr(x); if (Object.keys(x).length) return
    profile.update(() => ({ ...f, name: f.name.trim() })); setName(f.name.trim()); setEdit(false); toast('Perfil actualizado.')
  }

  const rows: [string, string][] = [
    ['E-mail', p.email || '—'], ['Telefone', p.phone || '—'], ['Data de nascimento', p.birth ? `${fmtDate(p.birth, { day: '2-digit', month: 'long', year: 'numeric' })} (${age(p.birth)} anos)` : '—'],
    ['Género', p.gender || 'Não indicado'], ['Localização', p.city || '—'],
  ]
  const prefs: [string, string][] = [['Local de treino', p.place || '—'], ['Dias de treino', p.days.join(', ') || '—'], ['Tempo por sessão', `${p.minutes} min`], ['Meta de sono', `${p.sleepGoal} h`]]

  return (
    <div>
      <PageHeader title="Meu perfil" action={<div className="flex gap-2"><Button variant="outline" to="/app/definicoes"><Settings className="h-4 w-4" />Definições</Button><Button onClick={open}><Pencil className="h-4 w-4" />Editar perfil</Button></div>} />

      <Card className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-lime/25 via-lime/5 to-transparent" />
        <div className="relative flex flex-col gap-5 pt-8 sm:flex-row sm:items-end">
          <div className="rounded-full ring-4 ring-surface"><Avatar name={p.name || '?'} size={96} /></div>
          <div className="flex-1">
            <h2 className="text-2xl font-extrabold">{p.name}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-mute">
              {p.city && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{p.city}</span>}
              <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />Membro desde {fmtDate(p.memberSince, { month: 'long', year: 'numeric' })}</span>
            </p>
            {p.bio && <p className="mt-3 max-w-2xl text-sm text-neutral-300">{p.bio}</p>}
          </div>
          <div className="flex gap-2">{p.level && <Badge>{p.level}</Badge>}</div>
        </div>
      </Card>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[[<Dumbbell key="a" className="h-5 w-5" />, 'Treinos', hist.length], [<Flame key="b" className="h-5 w-5" />, 'Sequência', `${streak(activity.data, hist)} dias`], [<Trophy key="c" className="h-5 w-5" />, 'Conquistas', `${ach.data.filter((a) => a.progress >= a.goal).length}/${ach.data.length}`], [<Target key="d" className="h-5 w-5" />, 'Variação de peso', wDelta === null ? '—' : `${wDelta > 0 ? '+' : ''}${wDelta.toFixed(1).replace('.', ',')} kg`]].map(([i, l, v]) => (
          <Card key={l as string}><span className="text-lime">{i}</span><p className="mt-3 text-2xl font-extrabold">{v as string}</p><p className="text-sm text-mute">{l as string}</p></Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>Dados pessoais</SectionTitle>
          <dl className="divide-y divide-line text-sm">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-mute">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}</dl>
        </Card>
        <Card>
          <SectionTitle>Objectivos e preferências</SectionTitle>
          <dl className="divide-y divide-line text-sm">
            <div className="flex justify-between gap-4 py-3"><dt className="text-mute">Objectivo</dt><dd className="text-right font-semibold">{p.goal || '—'}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-mute">Nível</dt><dd className="text-right font-semibold">{p.level || '—'}</dd></div>
            {prefs.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-mute">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}
          </dl>
          {p.wellbeing.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{p.wellbeing.map((w) => <Badge key={w} tone="gray">{w}</Badge>)}</div>}
        </Card>
      </div>

      <Card className="mt-6">
        <SectionTitle action={<Link to="/app/treinos" className="text-sm font-semibold text-lime hover:underline">Ver histórico</Link>}>Histórico de actividades · {Math.floor(totalMin / 60)} h no total</SectionTitle>
        {hist.length === 0 ? <EmptyState title="Sem actividades" text="Os teus treinos aparecerão aqui." action={<Button to="/app/treinos" size="sm">Registar treino</Button>} /> : (
          <ul className="grid gap-x-8 divide-y divide-line md:grid-cols-2 md:divide-y-0">
            {hist.slice(0, 6).map((h) => <li key={h.id} className="flex items-center justify-between border-b border-line py-3 text-sm md:[&:nth-last-child(-n+2)]:border-0"><span className="min-w-0 truncate font-semibold">{h.planName.split(' — ')[0]}</span><span className="ml-3 shrink-0 text-xs text-mute">{fmtDate(h.date)} · {h.duration} min</span></li>)}
          </ul>
        )}
      </Card>

      <Modal open={edit} onClose={() => setEdit(false)} title="Editar perfil">
        {f && (
          <div className="space-y-4">
            <Input label="Nome completo" value={f.name} error={err.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <Input label="Telefone" value={f.phone} error={err.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Localização" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} placeholder="Benguela, Angola" />
              <Select label="Género" optional value={f.gender} onChange={(e) => setF({ ...f, gender: e.target.value })}><option value="">Prefiro não dizer</option><option>Feminino</option><option>Masculino</option><option>Outro</option></Select>
            </div>
            <Textarea label="Sobre mim" value={f.bio} maxLength={200} onChange={(e) => setF({ ...f, bio: e.target.value })} />
            <Select label="Objectivo" value={f.goal} onChange={(e) => setF({ ...f, goal: e.target.value })}>{GOALS.map((g) => <option key={g}>{g}</option>)}</Select>
            <div className="grid grid-cols-2 gap-4">
              <Select label="Nível" value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}><option>Iniciante</option><option>Intermédio</option><option>Avançado</option></Select>
              <Select label="Local" value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })}><option>Ginásio</option><option>Casa</option><option>Ar livre</option></Select>
            </div>
            <div><p className="mb-2 text-sm font-semibold">Dias de treino</p><div className="flex flex-wrap gap-2">{DAYS.map((d) => <Chip key={d} active={f.days.includes(d)} onClick={() => setF({ ...f, days: f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d] })}>{d}</Chip>)}</div>{err.days && <p className="mt-1.5 text-xs text-red-400">{err.days}</p>}</div>
            <Button full size="lg" onClick={save}>Guardar alterações</Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
