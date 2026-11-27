import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Clock, Dumbbell, Flame, Plus, Repeat, Timer, Trash2 } from 'lucide-react'
import { Badge, Button, Card, Chip, EmptyState, ErrorState, Img, Input, Modal, PageHeader, Segmented, Select, Skeleton, Textarea } from '../components/ui'
import { useResource } from '../hooks/useResource'
import { useToast } from '../hooks/useToast'
import { logWorkout } from '../lib/calc'
import { fmtDate, today } from '../lib/utils'
import type { Muscle } from '../data/seed'

const MUSCLES: Muscle[] = ['Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Core', 'Cardio']

export default function Workouts() {
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const plans = useResource('plans'), history = useResource('history'), activity = useResource('activity')
  const [tab, setTab] = useState<'planos' | 'historico'>('planos')
  const [muscle, setMuscle] = useState<Muscle | 'Todos'>('Todos')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ planId: '', duration: '', date: today(), notes: '' })
  const [err, setErr] = useState<Record<string, string>>({})

  const all = [plans, history, activity]
  const error = all.find((r) => r.error)?.error
  if (error) return <ErrorState message={error} onRetry={() => all.forEach((r) => r.reload())} />
  if (!plans.data || !history.data || !activity.data)
    return <div className="space-y-5" aria-busy="true"><Skeleton className="h-12 w-72" /><Skeleton className="h-52" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-64" />)}</div></div>

  const sel = plans.data.find((p) => p.id === params.get('plan')) ?? plans.data[0]
  const exercises = sel.exercises.filter((e) => muscle === 'Todos' || e.muscle === muscle)
  const groups = Array.from(new Set(sel.exercises.map((e) => e.muscle)))
  const hist = history.data
  const totalMin = hist.reduce((s, h) => s + h.duration, 0)

  const open = () => {
    setForm({ planId: sel.id, duration: String(sel.duration), date: today(), notes: '' }); setErr({}); setModal(true)
  }
  const save = () => {
    const x: Record<string, string> = {}
    const d = Number(form.duration)
    if (!d || d < 5 || d > 300) x.duration = 'Indica uma duração entre 5 e 300 minutos.'
    if (!form.date || form.date > today()) x.date = 'A data não pode ser futura.'
    setErr(x)
    if (Object.keys(x).length) return
    const plan = plans.data!.find((p) => p.id === form.planId)!
    logWorkout(history.update, activity.update, plan, d, form.notes.trim() || undefined, form.date)
    setModal(false); setTab('historico'); toast('Treino registado com sucesso!')
  }
  const remove = (id: string) => { history.update((h) => h.filter((x) => x.id !== id)); toast('Registo removido.', 'info') }

  return (
    <div>
      <PageHeader title="Meus treinos" subtitle="Planos, exercícios e histórico de sessões." action={<Button onClick={open}><Plus className="h-4 w-4" />Registar treino</Button>} />
      <Segmented value={tab} onChange={setTab} options={[{ value: 'planos', label: 'Planos' }, { value: 'historico', label: `Histórico (${hist.length})` }]} className="mb-6" />

      {tab === 'planos' ? (
        <div className="space-y-6">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {plans.data.map((p) => <Chip key={p.id} active={p.id === sel.id} onClick={() => { setParams({ plan: p.id }); setMuscle('Todos') }}>{p.name.split(' — ')[0]}</Chip>)}
          </div>

          <Card className="relative overflow-hidden !p-0">
            <Img src={sel.image} alt="" className="absolute inset-0 h-full w-full opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/80 to-transparent" />
            <div className="relative p-6 sm:p-8">
              <div className="flex flex-wrap gap-2"><Badge>{sel.focus}</Badge><Badge tone="gray">{sel.level}</Badge></div>
              <h2 className="mt-3 max-w-xl text-2xl font-extrabold sm:text-3xl">{sel.name}</h2>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-300">
                <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-lime" />{sel.duration} min</span>
                <span className="flex items-center gap-2"><Flame className="h-4 w-4 text-lime" />~{sel.kcal} kcal</span>
                <span className="flex items-center gap-2"><Dumbbell className="h-4 w-4 text-lime" />{sel.exercises.length} exercícios</span>
              </div>
              <Button className="mt-6" onClick={open}>Registar este treino</Button>
            </div>
          </Card>

          <div>
            <p className="label mb-3">Grupo muscular</p>
            <div className="flex flex-wrap gap-2">
              <Chip active={muscle === 'Todos'} onClick={() => setMuscle('Todos')}>Todos</Chip>
              {MUSCLES.filter((m) => groups.includes(m)).map((m) => <Chip key={m} active={muscle === m} onClick={() => setMuscle(m)}>{m}</Chip>)}
            </div>
          </div>

          {exercises.length === 0 ? <EmptyState title="Sem exercícios para este filtro" /> : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {exercises.map((e) => (
                <Card key={e.id} hover className="group overflow-hidden !p-0">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Img src={e.image} alt={e.name} className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
                    <Badge className="absolute left-3 top-3 !bg-ink/80 backdrop-blur">{e.muscle}</Badge>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold leading-snug">{e.name}</h3>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                      {[[<Repeat key="a" className="h-3.5 w-3.5" />, 'Séries', e.sets], [<Dumbbell key="b" className="h-3.5 w-3.5" />, 'Reps', e.reps], [<Timer key="c" className="h-3.5 w-3.5" />, 'Descanso', e.rest + ' s']].map(([i, l, v]) => (
                        <div key={l as string} className="rounded-xl bg-ink px-2 py-2.5"><p className="flex items-center justify-center gap-1 text-[11px] text-mute">{i}{l}</p><p className="mt-0.5 text-sm font-extrabold">{v as string}</p></div>
                      ))}
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-mute">💡 {e.tip}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-3">
            {[['Sessões', hist.length], ['Tempo total', `${Math.floor(totalMin / 60)}h ${totalMin % 60}m`], ['Duração média', hist.length ? Math.round(totalMin / hist.length) + ' min' : '—']].map(([l, v]) => (
              <Card key={l as string} className="text-center"><p className="text-2xl font-extrabold sm:text-3xl">{v}</p><p className="mt-1 text-xs text-mute sm:text-sm">{l}</p></Card>
            ))}
          </div>
          {hist.length === 0 ? <EmptyState title="Ainda sem treinos registados" text="Regista a tua primeira sessão para começares o histórico." action={<Button onClick={open}>Registar treino</Button>} /> : (
            <Card className="!p-2 sm:!p-3">
              <ul className="divide-y divide-line">
                {hist.map((h) => (
                  <li key={h.id} className="flex items-center gap-3 p-3 sm:gap-4">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-surface2 text-center leading-none"><span className="text-[10px] uppercase text-mute">{fmtDate(h.date, { month: 'short' })}</span><span className="text-lg font-extrabold">{new Date(h.date).getDate()}</span></div>
                    <div className="min-w-0 flex-1"><p className="truncate font-bold">{h.planName}</p><p className="text-xs text-mute">{h.duration} min · {h.kcal} kcal{h.notes ? ` · ${h.notes}` : ''}</p></div>
                    <button onClick={() => remove(h.id)} aria-label="Remover registo" className="rounded-lg p-2 text-neutral-500 hover:bg-red-500/10 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Registar treino">
        <div className="space-y-4">
          <Select label="Plano" value={form.planId} onChange={(e) => { const p = plans.data!.find((x) => x.id === e.target.value)!; setForm({ ...form, planId: p.id, duration: String(p.duration) }) }}>
            {plans.data.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Duração (min)" type="number" inputMode="numeric" value={form.duration} error={err.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
            <Input label="Data" type="date" max={today()} value={form.date} error={err.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <Textarea label="Notas (opcional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Ex.: novo recorde no supino" />
          <Button full size="lg" onClick={save}>Guardar treino</Button>
        </div>
      </Modal>
    </div>
  )
}
