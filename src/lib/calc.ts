import type { DayActivity, Plan, Store, WorkoutLog } from '../data/seed'

export const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export const iso = (d: Date) => d.toISOString().slice(0, 10)
export const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d) }

/** Datas (ISO) da semana actual, de segunda a domingo. */
export function weekDates(): { date: string; label: string }[] {
  const now = new Date()
  const mondayOffset = (now.getDay() + 6) % 7
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now); d.setDate(now.getDate() - mondayOffset + i)
    return { date: iso(d), label: WD[d.getDay()] }
  })
}

export function streak(activity: DayActivity[], history: WorkoutLog[]) {
  const active = new Set([...activity.filter((a) => a.minutes >= 10).map((a) => a.date), ...history.map((h) => h.date)])
  let n = 0, i = active.has(daysAgo(0)) ? 0 : 1
  while (active.has(daysAgo(i))) { n++; i++ }
  return n
}

export const sumLastDays = (activity: DayActivity[], n: number, k: 'minutes' | 'kcal') =>
  activity.slice(-n).reduce((s, a) => s + a[k], 0)

export const macrosOf = (n: Store['nutrition']) => {
  const all = Object.values(n.meals).flat()
  return all.reduce((t, i) => ({ kcal: t.kcal + i.kcal, p: t.p + i.p, c: t.c + i.c, f: t.f + i.f }), { kcal: 0, p: 0, c: 0, f: 0 })
}
export const GOALS = { kcal: 2400, p: 160, c: 270, f: 70 }

/** Aplica um treino concluído ao histórico e ao registo de actividade do dia. */
export function logWorkout(
  history: (fn: (d: Store['history']) => Store['history']) => void,
  activity: (fn: (d: Store['activity']) => Store['activity']) => void,
  plan: Pick<Plan, 'id' | 'name' | 'kcal'>, duration: number, notes?: string, date = iso(new Date()),
) {
  const kcal = Math.round((plan.kcal / 60) * duration)
  history((h) => [{ id: 'h' + Date.now(), date, planId: plan.id, planName: plan.name, duration, kcal, notes }, ...h])
  activity((a) => {
    const idx = a.findIndex((x) => x.date === date)
    if (idx === -1) return [...a, { date, minutes: duration, kcal }]
    return a.map((x, i) => (i === idx ? { ...x, minutes: x.minutes + duration, kcal: x.kcal + kcal } : x))
  })
}
