import { Link } from 'react-router-dom'
import { ArrowRight, Check, Clock, Dumbbell, Flame, Lightbulb, Moon, Play, Target, Trophy } from 'lucide-react'
import { AreaTrend, Bars } from '../components/charts'
import { Badge, Button, Card, EmptyState, ErrorState, Img, ProgressBar, SectionTitle, Skeleton, StatCard } from '../components/ui'
import { useResource } from '../hooks/useResource'
import { useToast } from '../hooks/useToast'
import { WD, logWorkout, streak, sumLastDays, weekDates } from '../lib/calc'
import { cn, fmtDate } from '../lib/utils'

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 19 ? 'Boa tarde' : 'Boa noite' }

export default function Dashboard() {
  const toast = useToast()
  const profile = useResource('profile'), plans = useResource('plans'), schedule = useResource('schedule')
  const history = useResource('history'), activity = useResource('activity'), routine = useResource('routine')
  const water = useResource('water'), tips = useResource('tips'), ach = useResource('achievements')
  const all = [profile, plans, schedule, history, activity, routine, water, tips, ach]
  const error = all.find((r) => r.error)?.error
  const loading = all.some((r) => r.loading)

  if (error) return <ErrorState message={error} onRetry={() => all.forEach((r) => r.reload())} />
  if (loading || !profile.data || !plans.data || !schedule.data || !history.data || !activity.data || !routine.data || !water.data || !tips.data || !ach.data)
    return (
      <div className="space-y-6" aria-busy="true" aria-label="A carregar painel">
        <Skeleton className="h-16 w-80" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36" />)}</div>
        <div className="grid gap-6 lg:grid-cols-3"><Skeleton className="h-72 lg:col-span-2" /><Skeleton className="h-72" /></div>
      </div>
    )

  const p = profile.data, hist = history.data, act = activity.data
  const todayIso = new Date().toISOString().slice(0, 10)
  const todayLabel = WD[new Date().getDay()]
  const planId = schedule.data[todayLabel]
  const plan = plans.data.find((x) => x.id === planId)
  const doneToday = !!plan && hist.some((h) => h.date === todayIso && h.planId === plan.id)

  const week = weekDates()
  const weekDone = week.filter((w) => hist.some((h) => h.date === w.date)).length
  const weekTarget = Math.max(1, p.days.length || Object.values(schedule.data!).filter(Boolean).length)
  const last30 = hist.filter((h) => (Date.now() - new Date(h.date).getTime()) / 864e5 <= 30).length
  const minutes7 = sumLastDays(act, 7, 'minutes')
  const earned = ach.data.filter((a) => a.progress >= a.goal).length
  const st = streak(act, hist)
  const chart = act.slice(-7).map((a) => ({ dia: WD[new Date(a.date).getDay()], minutos: a.minutes, kcal: a.kcal, date: a.date }))
  const routineDone = routine.data.items.filter((i) => i.done).length
  const tip = tips.data[new Date().getDate() % tips.data.length]

  const complete = () => {
    if (!plan) return
    logWorkout(history.update, activity.update, plan, plan.duration)
    toast(`Treino “${plan.name.split(' — ')[0]}” registado! 💪`)
  }
  const toggleHabit = (id: string) => routine.update((r) => ({ ...r, items: r.items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) }))

  const goals = [
    { label: 'Treinos desta semana', v: weekDone, max: weekTarget, txt: `${weekDone}/${weekTarget}` },
    { label: 'Hidratação', v: water.data.glasses, max: 8, txt: `${water.data.glasses}/8 copos` },
    { label: 'Hábitos de hoje', v: routineDone, max: routine.data.items.length, txt: `${routineDone}/${routine.data.items.length}` },
    { label: 'Conquistas', v: earned, max: ach.data.length, txt: `${earned}/${ach.data.length}` },
  ]

  return (
    <div className="space-y-6">
      <div className="animate-fadeUp">
        <p className="text-sm text-mute">{(() => { const t = fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); return t.charAt(0).toUpperCase() + t.slice(1) })()}</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{greet()}, {p.name.split(' ')[0] || 'campeão'}! 👋</h1>
        <p className="mt-1 text-mute">{st > 2 ? `Estás numa sequência de ${st} dias. Não quebres a corrente!` : 'Cada treino conta. Vamos a isso?'}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={<Dumbbell className="h-5 w-5" />} label="Treinos realizados" value={last30} sub="últimos 30 dias" />
        <StatCard icon={<Clock className="h-5 w-5" />} label="Tempo de actividade" value={<>{Math.floor(minutes7 / 60)}h {minutes7 % 60}m</>} sub="últimos 7 dias" />
        <StatCard icon={<Trophy className="h-5 w-5" />} label="Objectivos alcançados" value={`${earned}/${ach.data.length}`} sub="conquistas desbloqueadas" />
        <StatCard icon={<Flame className="h-5 w-5" />} label="Sequência de dias activos" value={<>{st} <span className="text-lg font-bold text-mute">dias</span></>} delta={st >= 7 ? '🔥 Em chamas' : undefined} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Treino do dia */}
        <Card className="relative overflow-hidden p-0 lg:col-span-2">
          {plan ? (
            <div className="grid sm:grid-cols-[1fr_1.2fr]">
              <div className="relative min-h-48"><Img src={plan.image} alt={plan.name} className="absolute inset-0 h-full w-full" /><div className="absolute inset-0 bg-gradient-to-t from-surface/80 to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-surface" /></div>
              <div className="p-6">
                <Badge>Treino de hoje</Badge>
                <h2 className="mt-3 text-2xl font-extrabold leading-tight">{plan.name}</h2>
                <p className="mt-1 text-sm text-mute">{plan.exercises.length} exercícios · {plan.duration} min · ~{plan.kcal} kcal</p>
                <ul className="mt-4 space-y-1.5 text-sm text-neutral-300">
                  {plan.exercises.slice(0, 3).map((e) => <li key={e.id} className="flex justify-between"><span>{e.name}</span><span className="text-mute">{e.sets}×{e.reps}</span></li>)}
                  {plan.exercises.length > 3 && <li className="text-mute">+ {plan.exercises.length - 3} exercícios</li>}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2">
                  {doneToday ? <Badge className="!px-4 !py-2.5 !text-sm"><Check className="h-4 w-4" />Treino concluído</Badge> : <Button onClick={complete}><Play className="h-4 w-4" />Marcar como concluído</Button>}
                  <Button to="/app/treinos" variant="outline">Ver plano<ArrowRight className="h-4 w-4" /></Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-72 flex-col items-center justify-center p-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lime/15 text-lime"><Moon className="h-6 w-6" /></span>
              <h2 className="mt-4 text-xl font-extrabold">Dia de descanso</h2>
              <p className="mt-1 max-w-sm text-sm text-mute">O músculo cresce enquanto recuperas. Hidrata-te, alonga e dorme bem.</p>
              <Button to="/app/descanso" variant="outline" className="mt-5">Ver recuperação</Button>
            </div>
          )}
        </Card>

        {/* Calendário semanal */}
        <Card>
          <SectionTitle>Calendário semanal</SectionTitle>
          <ul className="space-y-2">
            {week.map((w) => {
              const pid = schedule.data![w.label], pl = plans.data!.find((x) => x.id === pid)
              const done = hist.some((h) => h.date === w.date), isToday = w.date === todayIso
              return (
                <li key={w.date} className={cn('flex items-center gap-3 rounded-xl border px-3 py-2.5', isToday ? 'border-lime/60 bg-lime/5' : 'border-line')}>
                  <span className={cn('flex h-9 w-9 items-center justify-center rounded-lg text-xs font-extrabold', done ? 'bg-lime text-ink' : 'bg-surface2 text-mute')}>{done ? <Check className="h-4 w-4" /> : w.label}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{pl ? pl.name.split(' — ')[0] : 'Descanso'}</p><p className="text-xs text-mute">{pl ? `${pl.duration} min` : 'Recuperação'}</p></div>
                  {isToday && <Badge tone="gray">Hoje</Badge>}
                </li>
              )
            })}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <SectionTitle><span className="flex items-center gap-2"><Target className="h-5 w-5 text-lime" />Progresso dos objectivos</span></SectionTitle>
          <div className="space-y-5">
            {goals.map((g) => (
              <div key={g.label}><div className="mb-2 flex justify-between text-sm"><span className="font-semibold">{g.label}</span><span className="text-mute">{g.txt}</span></div><ProgressBar value={g.v} max={g.max} label={g.label} /></div>
            ))}
          </div>
          <p className="mt-5 text-xs text-mute">Objectivo: <b className="text-white">{p.goal || 'por definir'}</b></p>
        </Card>
        <Card className="lg:col-span-2">
          <SectionTitle action={<Link to="/app/progresso" className="text-sm font-semibold text-lime hover:underline">Ver tudo</Link>}>Evolução da semana</SectionTitle>
          {act.length === 0 ? <EmptyState title="Ainda sem actividade" text="Regista o teu primeiro treino para veres os gráficos de evolução." action={<Button to="/app/treinos" size="sm">Registar treino</Button>} /> : (
            <div className="grid gap-6 sm:grid-cols-2">
              <div><p className="label mb-2">Minutos activos</p><AreaTrend data={chart} x="dia" y="minutos" unit="min" height={190} /></div>
              <div><p className="label mb-2">Calorias queimadas</p><Bars data={chart} x="dia" y="kcal" unit="kcal" height={190} highlight={(r) => r.date === todayIso} /></div>
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <SectionTitle action={<Link to="/app/habitos" className="text-sm font-semibold text-lime hover:underline">Gerir</Link>}>Hábitos diários</SectionTitle>
          <ul className="space-y-2">
            {routine.data.items.slice(0, 5).map((h) => (
              <li key={h.id}>
                <button onClick={() => toggleHabit(h.id)} aria-pressed={h.done} className={cn('flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition-colors', h.done ? 'border-lime/40 bg-lime/5' : 'border-line hover:border-lime/40')}>
                  <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full border', h.done ? 'border-lime bg-lime text-ink' : 'border-neutral-600')}>{h.done && <Check className="h-3.5 w-3.5" />}</span>
                  <span className={cn('font-semibold', h.done && 'text-mute line-through')}>{h.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
        <div className="space-y-6">
          <Card className="border-lime/20 bg-gradient-to-br from-lime/10 to-surface">
            <div className="flex items-center gap-2 text-lime"><Lightbulb className="h-5 w-5" /><span className="label !text-lime">Dica de saúde</span></div>
            <p className="mt-3 leading-relaxed">{tip}</p>
          </Card>
          <Card><p className="label">Meta de sono</p><p className="mt-1 text-2xl font-extrabold">{p.sleepGoal} h <span className="text-sm font-medium text-mute">por noite</span></p><Button to="/app/descanso" variant="ghost" size="sm" className="-ml-3 mt-2">Registar sono<ArrowRight className="h-4 w-4" /></Button></Card>
        </div>
        <Card>
          <SectionTitle>Actividades recentes</SectionTitle>
          {hist.length === 0 ? <EmptyState title="Sem actividades" text="Os teus treinos aparecem aqui." /> : (
            <ul className="divide-y divide-line">
              {hist.slice(0, 5).map((h) => (
                <li key={h.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/15 text-lime"><Dumbbell className="h-4 w-4" /></span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{h.planName.split(' — ')[0]}</p><p className="text-xs text-mute">{fmtDate(h.date)} · {h.duration} min</p></div>
                  <span className="text-sm font-bold">{h.kcal}<span className="text-xs font-normal text-mute"> kcal</span></span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
