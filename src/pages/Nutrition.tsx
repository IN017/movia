import { useState } from 'react'
import { Coffee, Droplets, Minus, Moon, Plus, Search, Sandwich, Sun, Trash2, Utensils } from 'lucide-react'
import { Bars, Donut } from '../components/charts'
import { Badge, Button, Card, EmptyState, ErrorState, Img, Input, Modal, PageHeader, ProgressBar, Ring, SectionTitle, Skeleton } from '../components/ui'
import { useResource } from '../hooks/useResource'
import { useToast } from '../hooks/useToast'
import { GOALS, macrosOf } from '../lib/calc'
import { IMG, cn, fmtDate } from '../lib/utils'
import type { Food, MealKey } from '../data/seed'

const MEALS: { key: MealKey; label: string; time: string; icon: typeof Coffee }[] = [
  { key: 'breakfast', label: 'Pequeno-almoço', time: '07:00 – 09:00', icon: Coffee },
  { key: 'lunch', label: 'Almoço', time: '12:00 – 14:00', icon: Sun },
  { key: 'snack', label: 'Lanche', time: '16:00 – 17:30', icon: Sandwich },
  { key: 'dinner', label: 'Jantar', time: '19:30 – 21:00', icon: Moon },
]
const SUGGESTIONS = [
  { t: 'Bowl de frango, arroz e feijão', d: '~620 kcal · 48 g proteína', img: IMG.bowl },
  { t: 'Salada colorida com abacate', d: '~340 kcal · gorduras boas', img: IMG.salad },
  { t: 'Aveia com fruta e iogurte', d: '~380 kcal · energia estável', img: IMG.food },
]

export default function Nutrition() {
  const toast = useToast()
  const nut = useResource('nutrition'), hist = useResource('nutritionHistory'), foods = useResource('foods'), water = useResource('water')
  const [meal, setMeal] = useState<MealKey | null>(null)
  const [q, setQ] = useState('')
  const [qty, setQty] = useState<Record<string, number>>({})

  const all = [nut, hist, foods, water]
  const error = all.find((r) => r.error)?.error
  if (error) return <ErrorState message={error} onRetry={() => all.forEach((r) => r.reload())} />
  if (!nut.data || !hist.data || !foods.data || !water.data)
    return <div className="space-y-5" aria-busy="true"><Skeleton className="h-12 w-72" /><Skeleton className="h-56" /><div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-44" />)}</div></div>

  const m = macrosOf(nut.data)
  const donut = [
    { name: 'Proteína', value: m.p * 4 || 1, color: '#B6F23A' },
    { name: 'Hidratos', value: m.c * 4 || 1, color: '#D4D4D4' },
    { name: 'Gordura', value: m.f * 9 || 1, color: '#525252' },
  ]
  const week = [...hist.data.map((h) => ({ dia: fmtDate(h.date, { weekday: 'short' }).replace('.', ''), kcal: h.kcal })), { dia: 'Hoje', kcal: m.kcal }]
  const list = foods.data.filter((f) => f.name.toLowerCase().includes(q.toLowerCase()))
  const glasses = water.data.glasses

  const add = (f: Food) => {
    const n = qty[f.id] ?? 1
    nut.update((d) => ({ ...d, meals: { ...d.meals, [meal!]: [...d.meals[meal!], { id: f.id + '-' + Date.now(), name: f.name, qty: n, unit: f.unit, kcal: f.kcal * n, p: f.p * n, c: f.c * n, f: f.f * n }] } }))
    toast(`${f.name} adicionado.`)
    setMeal(null); setQ(''); setQty({})
  }
  const remove = (k: MealKey, id: string) => nut.update((d) => ({ ...d, meals: { ...d.meals, [k]: d.meals[k].filter((i) => i.id !== id) } }))
  const setWater = (n: number) => water.update((w) => ({ ...w, glasses: Math.max(0, Math.min(12, n)) }))

  return (
    <div>
      <PageHeader title="Plano alimentar" subtitle="Regista refeições e acompanha calorias, macros e hidratação." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle>Resumo de hoje</SectionTitle>
          <div className="grid items-center gap-6 sm:grid-cols-[auto_1fr]">
            <div className="mx-auto"><Ring value={(m.kcal / GOALS.kcal) * 100} size={150} stroke={12}><p className="text-3xl font-extrabold">{m.kcal}</p><p className="text-xs text-mute">de {GOALS.kcal} kcal</p></Ring></div>
            <div className="space-y-4">
              {([['Proteína', m.p, GOALS.p], ['Hidratos', m.c, GOALS.c], ['Gordura', m.f, GOALS.f]] as const).map(([l, v, g]) => (
                <div key={l}><div className="mb-1.5 flex justify-between text-sm"><span className="font-semibold">{l}</span><span className="text-mute">{v} / {g} g</span></div><ProgressBar value={v} max={g} label={l} /></div>
              ))}
              <p className="text-sm text-mute">{m.kcal === 0 ? 'Ainda não registaste refeições hoje.' : m.kcal < GOALS.kcal ? `Faltam ${GOALS.kcal - m.kcal} kcal para a tua meta.` : 'Meta calórica atingida!'}</p>
            </div>
          </div>
        </Card>
        <Card>
          <SectionTitle>Macronutrientes</SectionTitle>
          <div className="flex flex-col items-center gap-4">
            <Donut data={donut} size={150} />
            <ul className="flex w-full justify-around text-xs">{donut.map((d) => <li key={d.name} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />{d.name}</li>)}</ul>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {MEALS.map(({ key, label, time, icon: Icon }) => {
            const items = nut.data!.meals[key], kcal = items.reduce((s, i) => s + i.kcal, 0)
            return (
              <Card key={key}>
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime/15 text-lime"><Icon className="h-5 w-5" /></span>
                  <div className="flex-1"><h3 className="font-bold">{label}</h3><p className="text-xs text-mute">{time}</p></div>
                  <Badge tone="gray">{kcal} kcal</Badge>
                  <Button size="sm" variant="outline" onClick={() => setMeal(key)} aria-label={`Adicionar alimento a ${label}`}><Plus className="h-4 w-4" /><span className="hidden sm:inline">Adicionar</span></Button>
                </div>
                {items.length === 0 ? <p className="mt-4 rounded-xl border border-dashed border-line py-5 text-center text-sm text-mute">Nada registado nesta refeição.</p> : (
                  <ul className="mt-4 divide-y divide-line">
                    {items.map((i) => (
                      <li key={i.id} className="flex items-center gap-3 py-2.5 text-sm">
                        <div className="min-w-0 flex-1"><p className="truncate font-semibold">{i.name}</p><p className="text-xs text-mute">{i.qty} × {i.unit} · P {i.p} · H {i.c} · G {i.f}</p></div>
                        <span className="font-bold">{i.kcal} <span className="text-xs font-normal text-mute">kcal</span></span>
                        <button onClick={() => remove(key, i.id)} aria-label={`Remover ${i.name}`} className="rounded-lg p-1.5 text-neutral-500 hover:bg-red-500/10 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )
          })}
        </div>

        <div className="space-y-6">
          <Card>
            <SectionTitle><span className="flex items-center gap-2"><Droplets className="h-5 w-5 text-lime" />Consumo de água</span></SectionTitle>
            <p className="text-3xl font-extrabold">{(glasses * 0.25).toFixed(2).replace('.', ',')} <span className="text-base font-medium text-mute">/ 2 L</span></p>
            <div className="mt-4 grid grid-cols-4 gap-2" role="group" aria-label="Copos de água">
              {Array.from({ length: 8 }).map((_, i) => (
                <button key={i} onClick={() => setWater(i + 1 === glasses ? i : i + 1)} aria-label={`${i + 1} copos`} aria-pressed={i < glasses}
                  className={cn('flex h-12 items-center justify-center rounded-xl border transition-colors', i < glasses ? 'border-lime bg-lime/15 text-lime' : 'border-line text-neutral-600 hover:border-lime/40')}><Droplets className="h-5 w-5" /></button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <Button variant="secondary" size="sm" onClick={() => setWater(glasses - 1)} aria-label="Remover copo"><Minus className="h-4 w-4" /></Button>
              <span className="text-sm text-mute">{glasses} copos (250 ml)</span>
              <Button size="sm" onClick={() => { setWater(glasses + 1); if (glasses + 1 === 8) toast('Meta de hidratação atingida! 💧') }} aria-label="Adicionar copo"><Plus className="h-4 w-4" /></Button>
            </div>
          </Card>
          <Card>
            <SectionTitle>Calorias da semana</SectionTitle>
            {hist.data.length === 0 && m.kcal === 0 ? <EmptyState title="Sem histórico" text="Regista refeições para veres a evolução." /> : <Bars data={week} x="dia" y="kcal" unit="kcal" height={180} refLine={GOALS.kcal} highlight={(r) => r.dia === 'Hoje'} />}
          </Card>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>Sugestões saudáveis</SectionTitle>
          <ul className="space-y-3">
            {SUGGESTIONS.map((s) => (
              <li key={s.t} className="flex items-center gap-4"><Img src={s.img} alt={s.t} className="h-16 w-16 shrink-0 rounded-xl" /><div><p className="font-bold">{s.t}</p><p className="text-xs text-mute">{s.d}</p></div></li>
            ))}
          </ul>
        </Card>
        <Card>
          <SectionTitle>Histórico alimentar</SectionTitle>
          {hist.data.length === 0 ? <EmptyState title="Sem histórico alimentar" /> : (
            <ul className="divide-y divide-line">
              {[...hist.data].reverse().map((h) => (
                <li key={h.date} className="flex items-center gap-3 py-2.5 text-sm"><span className="w-24 capitalize text-mute">{fmtDate(h.date, { weekday: 'short', day: '2-digit', month: 'short' })}</span><span className="flex-1 font-bold">{h.kcal} kcal</span><span className="text-xs text-mute">P {h.p} · H {h.c} · G {h.f}</span></li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Modal open={!!meal} onClose={() => { setMeal(null); setQ('') }} title={`Adicionar a ${MEALS.find((x) => x.key === meal)?.label ?? ''}`}>
        <Input label="Pesquisar alimento" value={q} onChange={(e) => setQ(e.target.value)} icon={<Search className="h-4 w-4" />} placeholder="Ex.: frango, arroz, funge…" />
        <ul className="mt-4 max-h-[48vh] space-y-2 overflow-y-auto pr-1">
          {list.length === 0 && <EmptyState title="Nenhum alimento encontrado" text="Tenta outro termo de pesquisa." />}
          {list.map((f) => (
            <li key={f.id} className="flex items-center gap-3 rounded-xl border border-line p-3">
              <Utensils className="h-4 w-4 shrink-0 text-lime" />
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{f.name}</p><p className="text-xs text-mute">{f.unit} · {f.kcal} kcal · P {f.p} H {f.c} G {f.f}</p></div>
              <div className="flex items-center gap-1">
                <button onClick={() => setQty({ ...qty, [f.id]: Math.max(1, (qty[f.id] ?? 1) - 1) })} aria-label="Menos" className="rounded-md p-1 text-mute hover:text-white"><Minus className="h-3.5 w-3.5" /></button>
                <span className="w-5 text-center text-sm font-bold">{qty[f.id] ?? 1}</span>
                <button onClick={() => setQty({ ...qty, [f.id]: Math.min(10, (qty[f.id] ?? 1) + 1) })} aria-label="Mais" className="rounded-md p-1 text-mute hover:text-white"><Plus className="h-3.5 w-3.5" /></button>
              </div>
              <Button size="sm" onClick={() => add(f)}>Add</Button>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  )
}
