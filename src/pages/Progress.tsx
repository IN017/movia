import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Award, Lock, Minus, Plus, Ruler, Scale } from 'lucide-react'
import { AreaTrend, Bars, LineTrend } from '../components/charts'
import { Badge, Button, Card, EmptyState, ErrorState, Input, Modal, PageHeader, ProgressBar, SectionTitle, Segmented, Skeleton } from '../components/ui'
import { useResource } from '../hooks/useResource'
import { useToast } from '../hooks/useToast'
import { cn, fmtDate, today } from '../lib/utils'

type Range = 'semana' | 'mes' | 'ano'
const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
const avg = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0)

function Delta({ v, unit, goodWhenDown, neutral }: { v: number; unit: string; goodWhenDown?: boolean; neutral?: boolean }) {
  if (Math.abs(v) < 0.05) return <span className="flex items-center gap-1 text-mute"><Minus className="h-3.5 w-3.5" />estável</span>
  const good = goodWhenDown ? v < 0 : v > 0
  const I = v > 0 ? ArrowUp : ArrowDown
  return <span className={cn('flex items-center gap-1 font-bold', neutral ? 'text-white' : good ? 'text-lime' : 'text-amber-300')}><I className="h-3.5 w-3.5" />{Math.abs(v).toFixed(1).replace('.', ',')} {unit}</span>
}

export default function Progress() {
  const toast = useToast()
  const weight = useResource('weight'), activity = useResource('activity'), measures = useResource('measures'), ach = useResource('achievements'), history = useResource('history')
  const [range, setRange] = useState<Range>('mes')
  const [wModal, setWModal] = useState(false)
  const [mModal, setMModal] = useState(false)
  const [kg, setKg] = useState('')
  const [kgErr, setKgErr] = useState('')
  const [mv, setMv] = useState<Record<string, string>>({})

  const all = [weight, activity, measures, ach, history]
  const error = all.find((r) => r.error)?.error

  const series = useMemo(() => {
    if (!weight.data || !activity.data) return null
    const n = range === 'semana' ? 7 : 30
    if (range !== 'ano') {
      const w = weight.data.slice(-n), a = activity.data.slice(-n)
      const lbl = (d: string) => (range === 'semana' ? fmtDate(d, { weekday: 'short' }).replace('.', '') : fmtDate(d, { day: '2-digit', month: 'short' }))
      return { w: w.map((x) => ({ x: lbl(x.date), kg: x.kg })), a: a.map((x) => ({ x: lbl(x.date), min: x.minutes })), first: w[0]?.kg, last: w.at(-1)?.kg, mins: a.reduce((s, x) => s + x.minutes, 0), prevMins: activity.data.slice(-2 * n, -n).reduce((s, x) => s + x.minutes, 0), active: a.filter((x) => x.minutes >= 25).length }
    }
    const byMonth = new Map<string, { kg: number[]; min: number }>()
    const last = [...weight.data]
    last.forEach((x) => { const k = x.date.slice(0, 7); byMonth.set(k, { kg: [...(byMonth.get(k)?.kg ?? []), x.kg], min: byMonth.get(k)?.min ?? 0 }) })
    activity.data.forEach((x) => { const k = x.date.slice(0, 7); const e = byMonth.get(k); if (e) e.min += x.minutes })
    const rows = [...byMonth.entries()].slice(-12)
    return {
      w: rows.map(([k, v]) => ({ x: MONTHS[+k.slice(5) - 1], kg: +avg(v.kg).toFixed(1) })),
      a: rows.map(([k, v]) => ({ x: MONTHS[+k.slice(5) - 1], min: Math.round(v.min / 60) })),
      first: weight.data[0]?.kg, last: weight.data.at(-1)?.kg, mins: activity.data.reduce((s, x) => s + x.minutes, 0), prevMins: 0, active: activity.data.filter((x) => x.minutes >= 25).length,
    }
  }, [range, weight.data, activity.data])

  if (error) return <ErrorState message={error} onRetry={() => all.forEach((r) => r.reload())} />
  if (!series || !measures.data || !ach.data || !history.data)
    return <div className="space-y-5" aria-busy="true"><Skeleton className="h-12 w-72" /><Skeleton className="h-80" /><div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-64" /><Skeleton className="h-64" /></div></div>

  const hasWeight = series.w.length > 0
  const saveWeight = () => {
    const v = Number(kg.replace(',', '.'))
    if (!v || v < 30 || v > 300) return setKgErr('Indica um peso entre 30 e 300 kg.')
    weight.update((w) => { const i = w.findIndex((x) => x.date === today()); return i >= 0 ? w.map((x, k) => (k === i ? { ...x, kg: v } : x)) : [...w, { date: today(), kg: v }] })
    setWModal(false); setKg(''); setKgErr(''); toast('Peso registado.')
  }
  const saveMeasures = () => {
    measures.update((m) => m.map((x) => (mv[x.name] && Number(mv[x.name].replace(',', '.')) > 0 ? { ...x, now: Number(mv[x.name].replace(',', '.')) } : x)))
    setMModal(false); toast('Medidas actualizadas.')
  }
  const delta = hasWeight && series.first != null && series.last != null ? series.last - series.first : 0
  const minsDelta = series.prevMins ? ((series.mins - series.prevMins) / series.prevMins) * 100 : null
  const rangeLabel = { semana: 'última semana', mes: 'último mês', ano: 'último ano' }[range]

  return (
    <div>
      <PageHeader title="Progresso e evolução" subtitle="Vê como estás a evoluir ao longo do tempo."
        action={<Button onClick={() => { setKg(''); setKgErr(''); setWModal(true) }}><Plus className="h-4 w-4" />Registar peso</Button>} />
      <Segmented value={range} onChange={setRange} className="mb-6" options={[{ value: 'semana', label: 'Semanal' }, { value: 'mes', label: 'Mensal' }, { value: 'ano', label: 'Anual' }]} />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle action={hasWeight && <Badge tone="gray">{series.last} kg</Badge>}><span className="flex items-center gap-2"><Scale className="h-5 w-5 text-lime" />Registo de peso</span></SectionTitle>
          {hasWeight ? <LineTrend data={series.w} x="x" y="kg" unit="kg" /> : <EmptyState title="Sem registos de peso" text="Regista o teu peso para acompanhares a evolução." action={<Button size="sm" onClick={() => setWModal(true)}>Registar peso</Button>} />}
        </Card>
        <Card>
          <SectionTitle>Comparação · {rangeLabel}</SectionTitle>
          <div className="space-y-5">
            <div><p className="label">Peso</p><p className="mt-1 text-2xl font-extrabold">{hasWeight ? `${series.first} → ${series.last} kg` : '—'}</p><div className="mt-1 text-sm">{hasWeight && <Delta v={delta} unit="kg" neutral />}</div></div>
            <div><p className="label">Tempo activo</p><p className="mt-1 text-2xl font-extrabold">{Math.floor(series.mins / 60)} h</p><div className="mt-1 text-sm">{minsDelta !== null ? <span className={cn('font-bold', minsDelta >= 0 ? 'text-lime' : 'text-amber-300')}>{minsDelta >= 0 ? '+' : ''}{minsDelta.toFixed(0)}% vs. período anterior</span> : <span className="text-mute">{series.active} dias activos</span>}</div></div>
            <div><p className="label">Treinos registados</p><p className="mt-1 text-2xl font-extrabold">{history.data.length}</p><p className="mt-1 text-sm text-mute">no total</p></div>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>{range === 'ano' ? 'Horas activas por mês' : 'Minutos activos'}</SectionTitle>
          {series.a.length ? (range === 'ano' ? <Bars data={series.a} x="x" y="min" unit="h" /> : <AreaTrend data={series.a} x="x" y="min" unit="min" />) : <EmptyState title="Sem actividade registada" />}
        </Card>
        <Card>
          <SectionTitle action={<Button variant="ghost" size="sm" onClick={() => { setMv({}); setMModal(true) }}>Actualizar</Button>}><span className="flex items-center gap-2"><Ruler className="h-5 w-5 text-lime" />Medidas corporais</span></SectionTitle>
          {measures.data.length === 0 ? <EmptyState title="Sem medidas" text="Regista as tuas medidas para acompanhares a composição corporal." action={<Button size="sm" onClick={() => setMModal(true)}>Registar medidas</Button>} /> : (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs uppercase tracking-wider text-mute"><th className="pb-3 font-semibold">Zona</th><th className="pb-3 font-semibold">Início</th><th className="pb-3 font-semibold">Agora</th><th className="pb-3 text-right font-semibold">Variação</th></tr></thead>
              <tbody className="divide-y divide-line">
                {measures.data.map((m) => (
                  <tr key={m.name}><td className="py-3 font-bold">{m.name}</td><td className="py-3 text-mute">{m.start} {m.unit}</td><td className="py-3">{m.now} {m.unit}</td><td className="flex justify-end py-3"><Delta v={m.now - m.start} unit={m.unit} goodWhenDown={m.name === 'Cintura' || m.name === 'Ancas'} /></td></tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <SectionTitle><span className="flex items-center gap-2"><Award className="h-5 w-5 text-lime" />Conquistas e objectivos</span></SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ach.data.map((a) => {
            const done = a.progress >= a.goal
            return (
              <div key={a.id} className={cn('rounded-2xl border p-4', done ? 'border-lime/40 bg-lime/5' : 'border-line')}>
                <div className="flex items-center gap-3">
                  <span className={cn('flex h-11 w-11 items-center justify-center rounded-xl', done ? 'bg-lime text-ink' : 'bg-surface2 text-neutral-500')}>{done ? <Award className="h-5 w-5" /> : <Lock className="h-5 w-5" />}</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-bold">{a.title}</p><p className="truncate text-xs text-mute">{a.desc}</p></div>
                </div>
                <div className="mt-4 flex items-center gap-3"><ProgressBar value={a.progress} max={a.goal} className="flex-1" label={a.title} /><span className="text-xs font-bold text-mute">{Math.min(a.progress, a.goal)}/{a.goal}</span></div>
              </div>
            )
          })}
        </div>
      </Card>

      <Modal open={wModal} onClose={() => setWModal(false)} title="Registar peso">
        <div className="space-y-4">
          <Input label="Peso (kg)" inputMode="decimal" value={kg} error={kgErr} onChange={(e) => setKg(e.target.value)} placeholder={series.last ? String(series.last) : '75,0'} />
          <Button full size="lg" onClick={saveWeight}>Guardar</Button>
        </div>
      </Modal>
      <Modal open={mModal} onClose={() => setMModal(false)} title="Actualizar medidas">
        <div className="space-y-4">
          {measures.data.length === 0 && <p className="text-sm text-mute">Ainda não tens medidas registadas.</p>}
          <div className="grid grid-cols-2 gap-4">
            {measures.data.map((m) => <Input key={m.name} label={`${m.name} (${m.unit})`} inputMode="decimal" placeholder={String(m.now)} value={mv[m.name] ?? ''} onChange={(e) => setMv({ ...mv, [m.name]: e.target.value })} />)}
          </div>
          {measures.data.length > 0 && <Button full size="lg" onClick={saveMeasures}>Guardar medidas</Button>}
        </div>
      </Modal>
    </div>
  )
}
