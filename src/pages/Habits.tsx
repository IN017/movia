import { useEffect, useState } from 'react'
import { BedDouble, Check, Droplets, Minus, Moon, Plus, Star } from 'lucide-react'
import { Bars } from '../components/charts'
import { Badge, Button, Card, EmptyState, ErrorState, Input, PageHeader, ProgressBar, Ring, SectionTitle, Segmented, Skeleton } from '../components/ui'
import { useResource } from '../hooks/useResource'
import { useToast } from '../hooks/useToast'
import { WD, daysAgo, weekDates } from '../lib/calc'
import { cn, fmtDate, today } from '../lib/utils'

type Tab = 'habitos' | 'descanso'
const QUALITY = ['', 'Muito mau', 'Mau', 'Razoável', 'Bom', 'Excelente']
const RECOVERY_TIPS = [
  ['Alongamentos e mobilidade', '10–15 minutos de alongamento reduzem a rigidez e melhoram a amplitude de movimento.'],
  ['Hidratação e proteína', 'Repõe líquidos e distribui a proteína ao longo do dia para reparar o músculo.'],
  ['Sono consistente', 'Deita-te e acorda a horas fixas — a regularidade vale tanto como a duração.'],
  ['Caminhada leve', 'Em dias de descanso, 20–30 minutos de caminhada aceleram a recuperação.'],
]

export default function Habits({ initial }: { initial: Tab }) {
  const toast = useToast()
  const [tab, setTab] = useState<Tab>(initial)
  useEffect(() => setTab(initial), [initial])
  const routine = useResource('routine'), water = useResource('water'), sleep = useResource('sleep'), recovery = useResource('recovery'), profile = useResource('profile')
  const [newHabit, setNewHabit] = useState('')
  const [hours, setHours] = useState(7.5)
  const [quality, setQuality] = useState(4)

  const all = [routine, water, sleep, recovery, profile]
  const error = all.find((r) => r.error)?.error
  if (error) return <ErrorState message={error} onRetry={() => all.forEach((r) => r.reload())} />
  if (!routine.data || !water.data || !sleep.data || !recovery.data || !profile.data)
    return <div className="space-y-5" aria-busy="true"><Skeleton className="h-12 w-72" /><div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-48" />)}</div></div>

  const r = routine.data, sleepGoal = profile.data.sleepGoal || 8
  const done = r.items.filter((i) => i.done).length
  const pct = Math.round((done / Math.max(1, r.items.length)) * 100)
  const past = Array.from({ length: 35 }, (_, i) => { const d = daysAgo(34 - i); return { d, v: d === today() ? done / Math.max(1, r.items.length) : r.history[d] ?? null } })
  const vals = past.map((p) => p.v).filter((v): v is number => v !== null)
  const consistency = vals.length ? Math.round((vals.filter((v) => v >= 0.6).length / vals.length) * 100) : 0

  const toggle = (id: string) => routine.update((x) => ({ ...x, items: x.items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) }))
  const addHabit = () => {
    const n = newHabit.trim(); if (n.length < 3) return toast('Escreve pelo menos 3 caracteres.', 'error')
    routine.update((x) => ({ ...x, items: [...x.items, { id: 'r' + Date.now(), name: n, time: 'Durante o dia', done: false }] })); setNewHabit(''); toast('Hábito adicionado.')
  }
  const removeHabit = (id: string) => routine.update((x) => ({ ...x, items: x.items.filter((i) => i.id !== id) }))
  const setWater = (n: number) => water.update((w) => ({ ...w, glasses: Math.max(0, Math.min(12, n)) }))

  const todaySleep = sleep.data.find((s) => s.date === today())
  const saveSleep = () => {
    sleep.update((s) => [...s.filter((x) => x.date !== today()), { date: today(), hours, quality }].sort((a, b) => a.date.localeCompare(b.date)))
    toast('Sono registado. Bom descanso!')
  }
  const last7 = sleep.data.slice(-7)
  const avgSleep = last7.length ? last7.reduce((s, x) => s + x.hours, 0) / last7.length : 0
  const avgQ = last7.length ? last7.reduce((s, x) => s + x.quality, 0) / last7.length : 0
  const chart = sleep.data.slice(-14).map((s) => ({ dia: fmtDate(s.date, { day: '2-digit' }), horas: s.hours, ok: s.hours >= sleepGoal }))
  const week = weekDates()
  const recent30 = recovery.data.filter((d) => d >= daysAgo(30)).length
  const toggleRest = (d: string) => recovery.update((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]))

  return (
    <div>
      <PageHeader title={tab === 'habitos' ? 'Hábitos saudáveis' : 'Descanso e recuperação'} subtitle="Pequenas acções diárias que constroem grandes resultados." />
      <Segmented value={tab} onChange={setTab} className="mb-6" options={[{ value: 'habitos', label: 'Hábitos' }, { value: 'descanso', label: 'Descanso' }]} />

      {tab === 'habitos' ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <SectionTitle action={<Badge>{done}/{r.items.length} hoje</Badge>}>Rotina diária</SectionTitle>
            {r.items.length === 0 ? <EmptyState title="Sem hábitos" text="Adiciona o teu primeiro hábito abaixo." /> : (
              <ul className="space-y-2">
                {r.items.map((h) => (
                  <li key={h.id} className="group flex items-center gap-2">
                    <button onClick={() => toggle(h.id)} aria-pressed={h.done} className={cn('flex flex-1 items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors', h.done ? 'border-lime/40 bg-lime/5' : 'border-line hover:border-lime/40')}>
                      <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full border', h.done ? 'border-lime bg-lime text-ink' : 'border-neutral-600')}>{h.done && <Check className="h-3.5 w-3.5" />}</span>
                      <span className="flex-1"><span className={cn('block text-sm font-bold', h.done && 'text-mute line-through')}>{h.name}</span><span className="text-xs text-mute">{h.time}</span></span>
                    </button>
                    <button onClick={() => removeHabit(h.id)} aria-label={`Remover ${h.name}`} className="rounded-lg p-2 text-neutral-600 hover:bg-red-500/10 hover:text-red-400"><Minus className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
            <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); addHabit() }}>
              <div className="flex-1"><Input label="Novo hábito" value={newHabit} onChange={(e) => setNewHabit(e.target.value)} placeholder="Ex.: Ler 10 páginas" /></div>
              <Button type="submit" className="mt-[29px]"><Plus className="h-4 w-4" />Adicionar</Button>
            </form>
          </Card>

          <div className="space-y-6">
            <Card className="flex items-center gap-5">
              <Ring value={pct} size={110}><span className="text-2xl font-extrabold">{pct}%</span></Ring>
              <div><p className="font-bold">Rotina de hoje</p><p className="mt-1 text-sm text-mute">{pct === 100 ? 'Dia perfeito! 🎉' : `Faltam ${r.items.length - done} hábitos.`}</p></div>
            </Card>
            <Card>
              <SectionTitle><span className="flex items-center gap-2"><Droplets className="h-5 w-5 text-lime" />Hidratação</span></SectionTitle>
              <div className="flex items-center justify-between"><Button variant="secondary" size="sm" onClick={() => setWater(water.data!.glasses - 1)} aria-label="Menos um copo"><Minus className="h-4 w-4" /></Button><p className="text-2xl font-extrabold">{water.data.glasses}<span className="text-sm font-medium text-mute"> / 8 copos</span></p><Button size="sm" onClick={() => setWater(water.data!.glasses + 1)} aria-label="Mais um copo"><Plus className="h-4 w-4" /></Button></div>
              <ProgressBar value={water.data.glasses} max={8} className="mt-4" label="Hidratação" />
            </Card>
          </div>

          <Card className="lg:col-span-3">
            <SectionTitle action={<Badge>{consistency}% de consistência</Badge>}>Consistência dos hábitos · últimas 5 semanas</SectionTitle>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d) => <p key={d} className="text-center text-xs text-mute">{d}</p>)}
              {Array.from({ length: (new Date(past[0].d).getDay() + 6) % 7 }).map((_, i) => <span key={'p' + i} />)}
              {past.map(({ d, v }) => (
                <div key={d} title={`${fmtDate(d)} — ${v === null ? 'sem dados' : Math.round(v * 100) + '%'}`} aria-label={`${fmtDate(d)}: ${v === null ? 'sem dados' : Math.round(v * 100) + '%'}`}
                  className={cn('aspect-square rounded-md sm:rounded-lg', d === today() && 'ring-2 ring-white/70')}
                  style={{ background: v === null ? '#232323' : `rgba(182,242,58,${0.15 + v * 0.85})` }} />
              ))}
            </div>
            <div className="mt-4 flex items-center justify-end gap-2 text-xs text-mute">Menos {[0.2, 0.45, 0.7, 1].map((o) => <span key={o} className="h-3.5 w-3.5 rounded" style={{ background: `rgba(182,242,58,${o})` }} />)} Mais</div>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="grid grid-cols-3 gap-3 lg:col-span-3">
            <Card className="text-center"><p className="text-2xl font-extrabold sm:text-3xl">{avgSleep ? avgSleep.toFixed(1).replace('.', ',') : '—'}<span className="text-sm text-mute"> h</span></p><p className="mt-1 text-xs text-mute sm:text-sm">Média 7 noites</p></Card>
            <Card className="text-center"><p className="text-2xl font-extrabold sm:text-3xl">{avgQ ? avgQ.toFixed(1).replace('.', ',') : '—'}<span className="text-sm text-mute"> /5</span></p><p className="mt-1 text-xs text-mute sm:text-sm">Qualidade média</p></Card>
            <Card className="text-center"><p className="text-2xl font-extrabold sm:text-3xl">{recent30}</p><p className="mt-1 text-xs text-mute sm:text-sm">Dias de recuperação (30 d)</p></Card>
          </div>

          <Card className="lg:col-span-2">
            <SectionTitle>Horas de sono · meta {sleepGoal} h</SectionTitle>
            {chart.length ? <Bars data={chart} x="dia" y="horas" unit="h" refLine={sleepGoal} domain={[0, 10]} highlight={(row) => !!row.ok} /> : <EmptyState title="Sem registos de sono" text="Regista a tua primeira noite ao lado." />}
          </Card>
          <Card>
            <SectionTitle><span className="flex items-center gap-2"><Moon className="h-5 w-5 text-lime" />Registar sono de hoje</span></SectionTitle>
            <label htmlFor="hrs" className="flex justify-between text-sm font-bold"><span>Horas dormidas</span><span className="text-lime">{hours.toString().replace('.', ',')} h</span></label>
            <input id="hrs" type="range" min={3} max={12} step={0.5} value={hours} onChange={(e) => setHours(+e.target.value)} className="mt-3 w-full accent-[#B6F23A]" />
            <p className="mt-5 text-sm font-bold">Qualidade do descanso · <span className="text-lime">{QUALITY[quality]}</span></p>
            <div className="mt-2 flex gap-1.5" role="radiogroup" aria-label="Qualidade do sono">
              {[1, 2, 3, 4, 5].map((q) => <button key={q} role="radio" aria-checked={quality === q} aria-label={`${q} estrelas`} onClick={() => setQuality(q)} className="rounded-lg p-1.5"><Star className={cn('h-7 w-7 transition-colors', q <= quality ? 'fill-lime text-lime' : 'text-neutral-600')} /></button>)}
            </div>
            <Button full className="mt-5" onClick={saveSleep}>{todaySleep ? 'Actualizar registo' : 'Guardar'}</Button>
            {todaySleep && <p className="mt-2 text-center text-xs text-mute">Já registado hoje: {todaySleep.hours} h</p>}
          </Card>

          <Card className="lg:col-span-3">
            <SectionTitle><span className="flex items-center gap-2"><BedDouble className="h-5 w-5 text-lime" />Dias de recuperação · esta semana</span></SectionTitle>
            <div className="grid grid-cols-7 gap-2">
              {week.map((w) => {
                const on = recovery.data!.includes(w.date), future = w.date > today()
                return (
                  <button key={w.date} disabled={future} onClick={() => toggleRest(w.date)} aria-pressed={on}
                    className={cn('flex flex-col items-center gap-1 rounded-xl border py-4 transition-colors disabled:opacity-40', on ? 'border-lime bg-lime/10 text-lime' : 'border-line text-mute hover:border-lime/40', w.date === today() && 'ring-1 ring-white/40')}>
                    <span className="text-xs font-bold">{w.label}</span><BedDouble className="h-5 w-5" /><span className="text-[10px]">{on ? 'Descanso' : future ? '' : 'Marcar'}</span>
                  </button>
                )
              })}
            </div>
            <p className="mt-3 text-xs text-mute">Marca os dias em que decidiste descansar. Recomendamos 2–3 dias de recuperação por semana.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {RECOVERY_TIPS.map(([t, d]) => <div key={t} className="rounded-2xl border border-line p-4"><p className="font-bold">{t}</p><p className="mt-1 text-xs leading-relaxed text-mute">{d}</p></div>)}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
