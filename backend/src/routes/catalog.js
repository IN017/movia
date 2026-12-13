import { Router } from 'express'
import { z } from 'zod'
import { Plan, Exercise, Food, Tip, ContactMessage, Profile } from '../models/index.js'
import { requireAuth } from '../middleware/auth.js'
import { wrap } from '../middleware/errors.js'
import rateLimit from 'express-rate-limit'
import { env } from '../config/env.js'

const router = Router()

/** GET /api/plans — planos com exercícios */
router.get('/plans', requireAuth, wrap(async (_req, res) => {
  const plans = await Plan.findAll({ include: [{ model: Exercise }], order: [['id', 'ASC'], [Exercise, 'position', 'ASC']] })
  res.json(plans.map((p) => ({
    id: p.key, name: p.name, focus: p.focus, level: p.level, duration: p.duration, kcal: p.kcal, image: p.image,
    exercises: p.Exercises.map((e) => ({ id: e.ref, name: e.name, muscle: e.muscle, sets: e.sets, reps: e.reps, rest: e.rest, image: e.image, tip: e.tip })),
  })))
}))

/** GET /api/foods — catálogo de alimentos */
router.get('/foods', requireAuth, wrap(async (_req, res) => {
  const foods = await Food.findAll({ order: [['id', 'ASC']] })
  res.json(foods.map((f) => ({ id: f.ref, name: f.name, unit: f.unit, kcal: f.kcal, p: f.p, c: f.c, f: f.f })))
}))

/** GET /api/tips — dicas de saúde */
router.get('/tips', requireAuth, wrap(async (_req, res) => {
  res.json((await Tip.findAll({ order: [['id', 'ASC']] })).map((t) => t.text))
}))

const WEEK = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
/** GET /api/schedule — distribui os planos pelos dias de treino escolhidos pelo utilizador. */
router.get('/schedule', requireAuth, wrap(async (req, res) => {
  const plans = await Plan.findAll({ order: [['id', 'ASC']], attributes: ['key'] })
  const profile = await Profile.findOne({ where: { UserId: req.user.id } })
  const days = profile.days.length ? profile.days : ['Seg', 'Qua', 'Sex', 'Sáb']
  const chosen = WEEK.filter((d) => days.includes(d))
  const out = Object.fromEntries(WEEK.map((d) => [d, null]))
  chosen.forEach((d, i) => { out[d] = plans[i % plans.length].key })
  res.json(out)
}))

const contactLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, skip: () => !env.rateLimit, message: { error: { message: 'Demasiados envios. Tenta mais tarde.' } } })
/** POST /api/contact — formulário de contactos da landing page (público) */
router.post('/contact', contactLimiter, wrap(async (req, res) => {
  const data = z.object({ name: z.string().trim().min(2).max(120), email: z.string().trim().email().max(160), message: z.string().trim().min(10).max(2000) }).parse(req.body)
  await ContactMessage.create(data)
  res.status(201).json({ ok: true })
}))

export default router
