/**
 * Recursos do utilizador autenticado (GET/PUT /api/me/:resource).
 * Cada recurso converte entre a forma usada pelo front-end e as tabelas normalizadas.
 */
import { Op } from 'sequelize'
import { z } from 'zod'
import {
  sequelize, User, Profile, InitialAssessment, WorkoutLog, ActivityDay, MealItem, DailyNutrition, WaterLog, WeightLog, Measure,
  Achievement, Habit, HabitLog, SleepLog, RecoveryDay, Notification,
} from '../models/index.js'
import { daysAgoStr, relativeTime, todayStr } from '../lib.js'

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida (AAAA-MM-DD).')
const str = (max) => z.string().trim().max(max)

/** Sincroniza as linhas de um utilizador: cria, actualiza e remove o que já não existe. */
async function syncRows(Model, userId, incoming, keyOf, t, scope = {}) {
  const existing = await Model.findAll({ where: { UserId: userId, ...scope }, transaction: t })
  const keys = new Set(incoming.map(keyOf))
  const remove = existing.filter((e) => !keys.has(keyOf(e))).map((e) => e.id)
  if (remove.length) await Model.destroy({ where: { id: remove }, transaction: t })
  const byKey = new Map(existing.map((e) => [keyOf(e), e]))
  const fresh = []
  for (const row of incoming) {
    const found = byKey.get(keyOf(row))
    if (!found) fresh.push({ ...row, UserId: userId })
    else if (Object.keys(row).some((k) => String(found[k] ?? '') !== String(row[k] ?? ''))) await found.update(row, { transaction: t })
  }
  if (fresh.length) await Model.bulkCreate(fresh, { transaction: t })
}

const consecutive = (set, from = 0) => {
  let n = 0, i = set.has(daysAgoStr(from)) ? from : from + 1
  while (set.has(daysAgoStr(i))) { n++; i++ }
  return n
}

/* ───────── Definições por recurso ───────── */
export const resources = {
  /* Perfil */
  profile: {
    schema: z.object({
      name: str(120).min(3, 'Indica o nome completo.'),
      phone: str(30).regex(/^$|^\+?[0-9 ]{9,15}$/, 'Telefone inválido.'),
      gender: z.enum(['', 'Feminino', 'Masculino', 'Outro']),
      city: str(120), bio: str(200), goal: str(60), level: str(30), place: str(30),
      days: z.array(z.enum(['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'])).max(7),
      minutes: z.number().int().min(10).max(240),
      wellbeing: z.array(str(60)).max(20),
      sleepGoal: z.number().min(3).max(12),
      onboarded: z.boolean(),
    }),
    async get(user) {
      const p = await Profile.findOne({ where: { UserId: user.id } })
      return {
        name: user.name, email: user.email, phone: user.phone, birth: user.birth ?? '', gender: user.gender,
        city: p.city, bio: p.bio, goal: p.goal, level: p.level, place: p.place, days: p.days, minutes: p.minutes,
        wellbeing: p.wellbeing, sleepGoal: p.sleepGoal, memberSince: user.createdAt.toISOString().slice(0, 10), onboarded: p.onboarded,
      }
    },
    async put(user, b, t) {
      await user.update({ name: b.name, phone: b.phone, gender: b.gender }, { transaction: t })
      const { name, phone, gender, ...rest } = b
      await Profile.update(rest, { where: { UserId: user.id }, transaction: t })
    },
  },

  /* Avaliação inicial — apenas persistida após consentimento explícito. */
  assessment: {
    schema: z.object({
      consent: z.literal(true),
      data: z.object({
        age: z.number().int().min(1).max(100),
        sex: z.enum(['', 'Feminino', 'Masculino', 'Outro']),
        weight: z.number().min(20).max(400),
        height: z.number().min(100).max(250),
        goal: z.enum(['Ganhar massa muscular', 'Perder peso', 'Melhorar a condição física', 'Manter a saúde', 'Aumentar a resistência']),
        experience: z.enum(['Iniciante', 'Intermédio', 'Avançado']),
        frequency: z.enum(['Nenhuma', '1 vez por semana', '2–3 vezes por semana', '4 ou mais vezes por semana']),
        place: z.enum(['Ginásio', 'Casa', 'Ar livre']),
        limitations: str(600).min(1),
      }),
    }),
    async get(user) {
      const row = await InitialAssessment.findOne({ where: { UserId: user.id } })
      return row ? { consent: true, data: row.data, consentGivenAt: row.consentAt.toISOString() } : null
    },
    async put(user, body, t) {
      const row = await InitialAssessment.findOne({ where: { UserId: user.id }, transaction: t })
      const consentAt = new Date()
      if (row) await row.update({ data: body.data, consentAt }, { transaction: t })
      else await InitialAssessment.create({ UserId: user.id, data: body.data, consentAt }, { transaction: t })
    },
  },

  /* Histórico de treinos */
  history: {
    schema: z.array(z.object({
      id: str(40).min(1), planId: str(20), planName: str(120), date, duration: z.number().int().min(1).max(600),
      kcal: z.number().int().min(0).max(5000), notes: str(300).nullish(),
    })).max(2000),
    async get(user) {
      const rows = await WorkoutLog.findAll({ where: { UserId: user.id }, order: [['date', 'DESC'], ['id', 'DESC']] })
      return rows.map((r) => ({ id: r.ref, date: r.date, planId: r.planKey, planName: r.planName, duration: r.duration, kcal: r.kcal, ...(r.notes ? { notes: r.notes } : {}) }))
    },
    put: (user, items, t) => syncRows(WorkoutLog, user.id, items.map((i) => ({ ref: i.id, planKey: i.planId, planName: i.planName, date: i.date, duration: i.duration, kcal: i.kcal, notes: i.notes ?? null })), (r) => r.ref, t),
  },

  /* Actividade diária */
  activity: {
    schema: z.array(z.object({ date, minutes: z.number().int().min(0).max(1440), kcal: z.number().int().min(0).max(20000) })).max(400),
    async get(user) {
      const rows = await ActivityDay.findAll({ where: { UserId: user.id, date: { [Op.gte]: daysAgoStr(364) } }, order: [['date', 'ASC']] })
      return rows.map((r) => ({ date: r.date, minutes: r.minutes, kcal: r.kcal }))
    },
    put: (user, items, t) => syncRows(ActivityDay, user.id, items, (r) => r.date, t),
  },

  /* Refeições de hoje */
  nutrition: {
    schema: z.object({
      date: date.optional(),
      meals: z.object(Object.fromEntries(['breakfast', 'lunch', 'snack', 'dinner'].map((m) => [m, z.array(z.object({
        id: str(60).min(1), name: str(120), qty: z.number().int().min(1).max(20), unit: str(40),
        kcal: z.number().int().min(0).max(10000), p: z.number().min(0).max(1000), c: z.number().min(0).max(1000), f: z.number().min(0).max(1000),
      })).max(40)]))),
    }),
    async get(user) {
      const today = todayStr()
      const rows = await MealItem.findAll({ where: { UserId: user.id, date: today }, order: [['id', 'ASC']] })
      const meals = { breakfast: [], lunch: [], snack: [], dinner: [] }
      for (const r of rows) meals[r.meal].push({ id: r.ref, name: r.name, qty: r.qty, unit: r.unit, kcal: r.kcal, p: r.p, c: r.c, f: r.f })
      return { date: today, meals }
    },
    async put(user, b, t) {
      const today = todayStr()
      const flat = Object.entries(b.meals).flatMap(([meal, items]) => items.map((i) => ({ ref: i.id, date: today, meal, name: i.name, qty: i.qty, unit: i.unit, kcal: i.kcal, p: i.p, c: i.c, f: i.f })))
      await syncRows(MealItem, user.id, flat, (r) => r.ref, t, { date: today })
      const sum = flat.reduce((s, i) => ({ kcal: s.kcal + i.kcal, p: s.p + i.p, c: s.c + i.c, f: s.f + i.f }), { kcal: 0, p: 0, c: 0, f: 0 })
      const row = { date: today, kcal: Math.round(sum.kcal), p: Math.round(sum.p), c: Math.round(sum.c), f: Math.round(sum.f) }
      const found = await DailyNutrition.findOne({ where: { UserId: user.id, date: today }, transaction: t })
      if (found) await found.update(row, { transaction: t })
      else await DailyNutrition.create({ ...row, UserId: user.id }, { transaction: t })
    },
  },

  /* Histórico alimentar (só leitura) */
  nutritionHistory: {
    async get(user) {
      const rows = await DailyNutrition.findAll({ where: { UserId: user.id, date: { [Op.lt]: todayStr() } }, order: [['date', 'DESC']], limit: 7 })
      return rows.reverse().map((r) => ({ date: r.date, kcal: r.kcal, p: r.p, c: r.c, f: r.f }))
    },
  },

  /* Água */
  water: {
    schema: z.object({ glasses: z.number().int().min(0).max(20) }),
    async get(user) {
      const w = await WaterLog.findOne({ where: { UserId: user.id, date: todayStr() } })
      return { date: todayStr(), glasses: w?.glasses ?? 0 }
    },
    async put(user, b, t) {
      const [row] = await WaterLog.findOrCreate({ where: { UserId: user.id, date: todayStr() }, defaults: { glasses: b.glasses }, transaction: t })
      if (row.glasses !== b.glasses) await row.update({ glasses: b.glasses }, { transaction: t })
    },
  },

  /* Peso */
  weight: {
    schema: z.array(z.object({ date, kg: z.number().min(20).max(400) })).max(400),
    async get(user) {
      const rows = await WeightLog.findAll({ where: { UserId: user.id, date: { [Op.gte]: daysAgoStr(364) } }, order: [['date', 'ASC']] })
      return rows.map((r) => ({ date: r.date, kg: r.kg }))
    },
    put: (user, items, t) => syncRows(WeightLog, user.id, items, (r) => r.date, t),
  },

  /* Medidas corporais */
  measures: {
    schema: z.array(z.object({ name: str(40).min(1), start: z.number().min(1).max(500), now: z.number().min(1).max(500), unit: str(10) })).max(20),
    async get(user) {
      const rows = await Measure.findAll({ where: { UserId: user.id }, order: [['id', 'ASC']] })
      return rows.map((r) => ({ name: r.name, start: r.startValue, now: r.currentValue, unit: r.unit }))
    },
    put: (user, items, t) => syncRows(Measure, user.id, items.map((i) => ({ name: i.name, startValue: i.start, currentValue: i.now, unit: i.unit })), (r) => r.name, t),
  },

  /* Conquistas — calculadas a partir dos registos do utilizador (só leitura) */
  achievements: {
    async get(user) {
      const uid = user.id
      const [catalog, workouts, weights, water, habits] = await Promise.all([
        Achievement.findAll({ order: [['id', 'ASC']] }),
        WorkoutLog.findAll({ where: { UserId: uid }, attributes: ['date'] }),
        WeightLog.findAll({ where: { UserId: uid }, order: [['date', 'ASC']] }),
        WaterLog.findAll({ where: { UserId: uid, glasses: { [Op.gte]: 8 } } }),
        Habit.findAll({ where: { UserId: uid }, include: [{ model: HabitLog, where: { date: { [Op.gte]: daysAgoStr(29) } }, required: false }] }),
      ])
      const week = new Set(workouts.filter((w) => w.date >= daysAgoStr(6)).map((w) => w.date)).size
      const perDay = {}
      for (const h of habits) for (const l of h.HabitLogs) if (l.done) perDay[l.date] = (perDay[l.date] ?? 0) + 1
      const goodDays = Object.values(perDay).filter((n) => habits.length && n / habits.length >= 0.6).length
      const delta = weights.length > 1 ? Math.abs(weights.at(-1).kg - weights[0].kg) : 0
      const progress = {
        a1: Math.min(1, workouts.length), a2: week, a3: goodDays, a4: Math.floor(delta), a5: consecutive(new Set(water.map((w) => w.date))), a6: workouts.length,
      }
      return catalog.map((a) => ({ id: a.key, title: a.title, desc: a.description, goal: a.goal, progress: Math.min(progress[a.key] ?? 0, a.goal) }))
    },
  },

  /* Rotina diária (hábitos) */
  routine: {
    schema: z.object({
      date: date.optional(), history: z.record(z.number()).optional(),
      items: z.array(z.object({ id: str(40).min(1), name: str(120).min(1), time: str(40), done: z.boolean() })).max(30),
    }),
    async get(user) {
      const today = todayStr()
      const habits = await Habit.findAll({
        where: { UserId: user.id }, order: [['position', 'ASC']],
        include: [{ model: HabitLog, where: { date: { [Op.gte]: daysAgoStr(35) } }, required: false }],
      })
      const history = {}
      for (const h of habits) for (const l of h.HabitLogs) if (l.done && l.date !== today) history[l.date] = (history[l.date] ?? 0) + 1
      for (const d of Object.keys(history)) history[d] = Math.round((history[d] / habits.length) * 100) / 100
      // dias passados sem qualquer registo de hábito concluído ficam fora do mapa
      return {
        date: today, history,
        items: habits.map((h) => ({ id: h.ref, name: h.name, time: h.time, done: h.HabitLogs.some((l) => l.date === today && l.done) })),
      }
    },
    async put(user, b, t) {
      const today = todayStr()
      const existing = await Habit.findAll({ where: { UserId: user.id }, transaction: t })
      const keep = new Set(b.items.map((i) => i.id))
      const drop = existing.filter((h) => !keep.has(h.ref)).map((h) => h.id)
      if (drop.length) await Habit.destroy({ where: { id: drop }, transaction: t })
      const byRef = new Map(existing.map((h) => [h.ref, h]))
      for (const [position, i] of b.items.entries()) {
        let h = byRef.get(i.id)
        if (!h) h = await Habit.create({ UserId: user.id, ref: i.id, name: i.name, time: i.time, position }, { transaction: t })
        else await h.update({ name: i.name, time: i.time, position }, { transaction: t })
        const [log] = await HabitLog.findOrCreate({ where: { HabitId: h.id, date: today }, defaults: { done: i.done }, transaction: t })
        if (log.done !== i.done) await log.update({ done: i.done }, { transaction: t })
      }
    },
  },

  /* Sono */
  sleep: {
    schema: z.array(z.object({ date, hours: z.number().min(0).max(24), quality: z.number().int().min(1).max(5) })).max(400),
    async get(user) {
      const rows = await SleepLog.findAll({ where: { UserId: user.id }, order: [['date', 'DESC']], limit: 14 })
      return rows.reverse().map((r) => ({ date: r.date, hours: r.hours, quality: r.quality }))
    },
    put: (user, items, t) => syncRows(SleepLog, user.id, items, (r) => r.date, t),
  },

  /* Dias de recuperação */
  recovery: {
    schema: z.array(date).max(400),
    async get(user) {
      const rows = await RecoveryDay.findAll({ where: { UserId: user.id }, order: [['date', 'ASC']] })
      return rows.map((r) => r.date)
    },
    put: (user, items, t) => syncRows(RecoveryDay, user.id, items.map((d) => ({ date: d })), (r) => r.date, t),
  },

  /* Notificações — o cliente só pode alterar o estado "lida" */
  notifications: {
    schema: z.array(z.object({ id: z.union([z.string(), z.number()]), read: z.boolean() }).passthrough()).max(200),
    async get(user) {
      const rows = await Notification.findAll({ where: { UserId: user.id }, order: [['createdAt', 'DESC']], limit: 50 })
      return rows.map((n) => ({ id: String(n.id), title: n.title, text: n.text, time: relativeTime(n.createdAt), read: n.read, kind: n.kind }))
    },
    async put(user, items, t) {
      const read = items.filter((i) => i.read).map((i) => Number(i.id)).filter(Number.isInteger)
      if (read.length) await Notification.update({ read: true }, { where: { UserId: user.id, id: read }, transaction: t })
    },
  },
}

/** Lê um recurso do utilizador. */
export async function readResource(name, user) {
  return resources[name].get(user)
}

/** Valida e grava um recurso numa transacção; devolve o estado actualizado. */
export async function writeResource(name, user, body) {
  const def = resources[name]
  const data = def.schema.parse(body)
  await sequelize.transaction((t) => def.put(user, data, t))
  if (name === 'profile') await user.reload()
  return def.get(user)
}

export const writableResources = Object.keys(resources).filter((k) => resources[k].put)
export { User }
