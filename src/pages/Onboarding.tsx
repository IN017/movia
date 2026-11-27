import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Building2, Check, Dumbbell, Flame, HeartPulse, Home, Mountain, Scale, Timer, Trees, Trophy, Zap } from 'lucide-react'
import { Logo } from '../components/Logo'
import { Button, ErrorState, ProgressBar, Skeleton } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { useResource } from '../hooks/useResource'
import { useToast } from '../hooks/useToast'
import { cn } from '../lib/utils'
import type { ReactNode } from 'react'

type Opt = { v: string; t: string; d?: string; icon: ReactNode }
const GOALS: Opt[] = [
  { v: 'Ganhar massa muscular', t: 'Ganhar massa muscular', d: 'Hipertrofia e força', icon: <Dumbbell /> },
  { v: 'Perder peso', t: 'Perder peso', d: 'Queimar gordura com saúde', icon: <Scale /> },
  { v: 'Melhorar a condição física', t: 'Melhorar a condição física', d: 'Mais energia e mobilidade', icon: <Zap /> },
  { v: 'Manter a saúde', t: 'Manter a saúde', d: 'Equilíbrio e bem-estar', icon: <HeartPulse /> },
  { v: 'Aumentar a resistência', t: 'Aumentar a resistência', d: 'Cardio e fôlego', icon: <Flame /> },
]
const LEVELS: Opt[] = [
  { v: 'Iniciante', t: 'Iniciante', d: 'Estou a começar ou a retomar', icon: <Mountain /> },
  { v: 'Intermédio', t: 'Intermédio', d: 'Treino com regularidade há meses', icon: <Trophy /> },
  { v: 'Avançado', t: 'Avançado', d: 'Anos de treino consistente', icon: <Flame /> },
]
const PLACES: Opt[] = [
  { v: 'Ginásio', t: 'Ginásio', d: 'Máquinas, barras e halteres', icon: <Building2 /> },
  { v: 'Casa', t: 'Casa', d: 'Peso corporal e equipamento leve', icon: <Home /> },
  { v: 'Ar livre', t: 'Ar livre', d: 'Parques, corrida e calistenia', icon: <Trees /> },
]
const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
const TIMES = [20, 30, 45, 60, 90]
const WELL = ['Beber 2 L de água', 'Dormir 8 h', 'Alongar 10 min', 'Caminhar 8 000 passos', 'Reduzir açúcar', 'Meditar 5 min', 'Cozinhar em casa', 'Menos tempo de ecrã']
const STEPS = ['Objectivo', 'Experiência', 'Local', 'Disponibilidade', 'Bem-estar']

function Choice({ o, active, onClick }: { o: Opt; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={cn('flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all', active ? 'border-lime bg-lime/10 shadow-glow' : 'border-line bg-surface hover:border-lime/50')}>
      <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl [&>svg]:h-6 [&>svg]:w-6', active ? 'bg-lime text-ink' : 'bg-surface2 text-lime')}>{o.icon}</span>
      <span className="flex-1"><span className="block font-bold">{o.t}</span>{o.d && <span className="text-sm text-mute">{o.d}</span>}</span>
      {active && <Check className="h-5 w-5 text-lime" />}
    </button>
  )
}

export default function Onboarding() {
  const { user } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const { data, loading, error, reload, update } = useResource('profile')
  const [step, setStep] = useState(0)
  const [a, setA] = useState({ goal: '', level: '', place: '', days: [] as string[], minutes: 45, wellbeing: [] as string[], sleepGoal: 8 })
  const [busy, setBusy] = useState(false)

  if (!user) return <Navigate to="/entrar" replace />

  const valid = [!!a.goal, !!a.level, !!a.place, a.days.length > 0, true][step]
  const toggle = (k: 'days' | 'wellbeing', v: string) => setA((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }))

  const finish = () => {
    setBusy(true)
    update((p) => ({ ...p, ...a, onboarded: true }))
    toast('Perfil configurado! Bem-vindo à MOVIA.')
    setTimeout(() => nav('/app', { replace: true }), 600)
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-5 py-8">
      <div className="flex items-center justify-between"><Logo /><span className="text-sm text-mute">Passo {step + 1} de {STEPS.length}</span></div>
      <div className="mt-8">
        <ProgressBar value={step + 1} max={STEPS.length} label="Progresso da configuração" />
        <ol className="mt-3 hidden justify-between text-xs sm:flex">
          {STEPS.map((s, i) => <li key={s} className={cn('font-semibold', i <= step ? 'text-lime' : 'text-neutral-500')}>{s}</li>)}
        </ol>
      </div>

      <div className="flex-1 py-10">
        {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Skeleton className="h-64 w-full" /> : (
          <div key={step} className="animate-fadeUp">
            {step === 0 && <>
              <h1 className="text-3xl font-extrabold tracking-tight">Qual é o teu objectivo principal{data?.name ? `, ${data.name.split(' ')[0]}` : ''}?</h1>
              <p className="mt-2 text-mute">Vamos adaptar os treinos e as metas a isto.</p>
              <div className="mt-6 space-y-3">{GOALS.map((o) => <Choice key={o.v} o={o} active={a.goal === o.v} onClick={() => setA({ ...a, goal: o.v })} />)}</div>
            </>}
            {step === 1 && <>
              <h1 className="text-3xl font-extrabold tracking-tight">Qual é o teu nível de experiência?</h1>
              <p className="mt-2 text-mute">Sê honesto — a progressão certa evita lesões.</p>
              <div className="mt-6 space-y-3">{LEVELS.map((o) => <Choice key={o.v} o={o} active={a.level === o.v} onClick={() => setA({ ...a, level: o.v })} />)}</div>
            </>}
            {step === 2 && <>
              <h1 className="text-3xl font-extrabold tracking-tight">Onde preferes treinar?</h1>
              <p className="mt-2 text-mute">Escolhemos exercícios compatíveis com o teu espaço.</p>
              <div className="mt-6 space-y-3">{PLACES.map((o) => <Choice key={o.v} o={o} active={a.place === o.v} onClick={() => setA({ ...a, place: o.v })} />)}</div>
            </>}
            {step === 3 && <>
              <h1 className="text-3xl font-extrabold tracking-tight">Quando podes treinar?</h1>
              <p className="mt-2 text-mute">Escolhe os dias e o tempo disponível por sessão.</p>
              <p className="label mt-6">Dias disponíveis</p>
              <div className="mt-3 grid grid-cols-7 gap-2">
                {DAYS.map((d) => (
                  <button key={d} type="button" aria-pressed={a.days.includes(d)} onClick={() => toggle('days', d)}
                    className={cn('rounded-xl border py-3.5 text-sm font-bold transition-colors', a.days.includes(d) ? 'border-lime bg-lime text-ink' : 'border-line bg-surface text-mute hover:border-lime/50')}>{d}</button>
                ))}
              </div>
              <p className="label mt-8 flex items-center gap-2"><Timer className="h-4 w-4" />Tempo por sessão</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {TIMES.map((t) => <button key={t} type="button" aria-pressed={a.minutes === t} onClick={() => setA({ ...a, minutes: t })}
                  className={cn('rounded-xl border px-5 py-3 text-sm font-bold transition-colors', a.minutes === t ? 'border-lime bg-lime text-ink' : 'border-line bg-surface text-mute hover:border-lime/50')}>{t} min</button>)}
              </div>
              {a.days.length === 0 && <p className="mt-4 text-sm text-amber-300">Escolhe pelo menos um dia para continuar.</p>}
            </>}
            {step === 4 && <>
              <h1 className="text-3xl font-extrabold tracking-tight">Hábitos e objectivos de bem-estar</h1>
              <p className="mt-2 text-mute">Escolhe os hábitos que queres acompanhar diariamente.</p>
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {WELL.map((w) => (
                  <button key={w} type="button" aria-pressed={a.wellbeing.includes(w)} onClick={() => toggle('wellbeing', w)}
                    className={cn('flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition-colors', a.wellbeing.includes(w) ? 'border-lime bg-lime/10' : 'border-line bg-surface hover:border-lime/50')}>
                    {w}{a.wellbeing.includes(w) && <Check className="h-4 w-4 text-lime" />}
                  </button>
                ))}
              </div>
              <div className="mt-8 rounded-2xl border border-line bg-surface p-5">
                <label htmlFor="sleep" className="flex justify-between text-sm font-bold"><span>Meta de sono por noite</span><span className="text-lime">{a.sleepGoal} h</span></label>
                <input id="sleep" type="range" min={5} max={10} step={0.5} value={a.sleepGoal} onChange={(e) => setA({ ...a, sleepGoal: +e.target.value })} className="mt-4 w-full accent-[#B6F23A]" />
              </div>
            </>}
          </div>
        )}
      </div>

      <div className="sticky bottom-0 flex gap-3 border-t border-line bg-ink py-4">
        <Button variant="outline" size="lg" onClick={() => setStep(step - 1)} disabled={step === 0}><ArrowLeft className="h-4 w-4" />Voltar</Button>
        {step < STEPS.length - 1
          ? <Button size="lg" className="flex-1" onClick={() => setStep(step + 1)} disabled={!valid || loading}>Continuar<ArrowRight className="h-4 w-4" /></Button>
          : <Button size="lg" className="flex-1" onClick={finish} loading={busy} disabled={loading}>Concluir configuração</Button>}
      </div>
    </div>
  )
}
