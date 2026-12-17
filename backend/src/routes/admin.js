import { Router } from 'express'
import { Op } from 'sequelize'
import { z } from 'zod'
import { sequelize, User, WorkoutLog, Post, Comment, ContactMessage, Plan, Exercise, Food, Tip, Challenge } from '../models/index.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { HttpError, wrap } from '../middleware/errors.js'

const router = Router()
router.use(requireAuth, requireRole('admin'))

const positiveId = z.coerce.number().int().positive()
const pageQuery = z.object({ page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) })
const roles = ['user', 'coach', 'admin']
const userShape = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt })
const paginated = (rows, count, page, pageSize) => ({ items: rows, page, pageSize, total: count, totalPages: Math.ceil(count / pageSize) })
const idOr404 = async (Model, id, label) => {
  const item = await Model.findByPk(id)
  if (!item) throw new HttpError(404, `${label} não encontrado.`)
  return item
}

router.get('/stats', wrap(async (_req, res) => {
  const now = new Date()
  const since7 = new Date(now); since7.setUTCDate(since7.getUTCDate() - 6); since7.setUTCHours(0, 0, 0, 0)
  const since30 = new Date(now); since30.setUTCDate(since30.getUTCDate() - 29); since30.setUTCHours(0, 0, 0, 0)
  const [users, new7, new30, workouts, posts, unreadMessages, grouped] = await Promise.all([
    User.count(), User.count({ where: { createdAt: { [Op.gte]: since7 } } }), User.count({ where: { createdAt: { [Op.gte]: since30 } } }),
    WorkoutLog.count(), Post.count(), ContactMessage.count({ where: { isRead: false } }),
    User.findAll({ attributes: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'date'], [sequelize.fn('COUNT', sequelize.col('id')), 'count']], where: { createdAt: { [Op.gte]: since30 } }, group: [sequelize.fn('DATE', sequelize.col('createdAt'))], raw: true }),
  ])
  const byDate = new Map(grouped.map((row) => [String(row.date).slice(0, 10), Number(row.count)]))
  const registrations = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(since30); date.setUTCDate(date.getUTCDate() + index)
    const key = date.toISOString().slice(0, 10)
    return { date: key, count: byDate.get(key) ?? 0 }
  })
  res.json({ users, new7, new30, workouts, posts, unreadMessages, registrations })
}))

router.get('/users', wrap(async (req, res) => {
  const { page, pageSize } = pageQuery.parse(req.query)
  const q = z.string().trim().max(160).optional().parse(req.query.q)
  const role = z.enum(roles).optional().parse(req.query.role || undefined)
  const where = { ...(role ? { role } : {}), ...(q ? { [Op.or]: [{ name: { [Op.like]: `%${q}%` } }, { email: { [Op.like]: `%${q}%` } }] } : {}) }
  const { rows, count } = await User.findAndCountAll({ where, attributes: ['id', 'name', 'email', 'role', 'createdAt'], order: [['createdAt', 'DESC']], limit: pageSize, offset: (page - 1) * pageSize })
  res.json(paginated(rows.map(userShape), count, page, pageSize))
}))

router.patch('/users/:id', wrap(async (req, res) => {
  const id = positiveId.parse(req.params.id)
  const data = z.object({ name: z.string().trim().min(2).max(120).optional(), role: z.enum(roles).optional() }).refine((v) => Object.keys(v).length > 0).parse(req.body)
  const user = await idOr404(User, id, 'Utilizador')
  if (data.role && data.role !== 'admin' && user.id === req.user.id) throw new HttpError(400, 'Não podes remover o teu próprio papel de administrador.')
  if (user.role === 'admin' && data.role && data.role !== 'admin') {
    const admins = await User.count({ where: { role: 'admin' } })
    if (admins <= 1) throw new HttpError(400, 'Não podes despromover o último administrador.')
  }
  await user.update(data)
  res.json(userShape(user))
}))

router.delete('/users/:id', wrap(async (req, res) => {
  const id = positiveId.parse(req.params.id)
  if (id === req.user.id) throw new HttpError(400, 'Não podes eliminar a tua própria conta de administrador.')
  const user = await idOr404(User, id, 'Utilizador')
  if (user.role === 'admin' && await User.count({ where: { role: 'admin' } }) <= 1) throw new HttpError(400, 'Não podes eliminar o último administrador.')
  await user.destroy()
  res.status(204).end()
}))

const planSchema = z.object({ key: z.string().trim().min(1).max(20), name: z.string().trim().min(2).max(120), focus: z.string().trim().min(2).max(60), level: z.string().trim().min(2).max(40), duration: z.coerce.number().int().positive().max(600), kcal: z.coerce.number().int().min(0).max(10000), image: z.string().max(400).default('') })
router.get('/plans', wrap(async (_req, res) => res.json(await Plan.findAll({ include: [Exercise], order: [['id', 'ASC'], [Exercise, 'position', 'ASC']] }))))
router.post('/plans', wrap(async (req, res) => res.status(201).json(await Plan.create(planSchema.parse(req.body)))))
router.put('/plans/:id', wrap(async (req, res) => { const plan = await idOr404(Plan, positiveId.parse(req.params.id), 'Plano'); await plan.update(planSchema.partial().parse(req.body)); res.json(plan) }))
router.delete('/plans/:id', wrap(async (req, res) => { const plan = await idOr404(Plan, positiveId.parse(req.params.id), 'Plano'); await plan.destroy(); res.status(204).end() }))

const exerciseSchema = z.object({ ref: z.string().trim().min(1).max(20), name: z.string().trim().min(2).max(120), muscle: z.enum(['Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Core', 'Cardio']), sets: z.coerce.number().int().positive().max(100), reps: z.string().trim().min(1).max(20), rest: z.coerce.number().int().min(0).max(3600), image: z.string().max(400).default(''), tip: z.string().max(240).default(''), position: z.coerce.number().int().min(0).default(0) })
router.post('/plans/:id/exercises', wrap(async (req, res) => { const plan = await idOr404(Plan, positiveId.parse(req.params.id), 'Plano'); res.status(201).json(await Exercise.create({ ...exerciseSchema.parse(req.body), PlanId: plan.id })) }))
router.put('/exercises/:id', wrap(async (req, res) => { const exercise = await idOr404(Exercise, positiveId.parse(req.params.id), 'Exercício'); await exercise.update(exerciseSchema.partial().parse(req.body)); res.json(exercise) }))
router.delete('/exercises/:id', wrap(async (req, res) => { const exercise = await idOr404(Exercise, positiveId.parse(req.params.id), 'Exercício'); await exercise.destroy(); res.status(204).end() }))

const foodSchema = z.object({ ref: z.string().trim().min(1).max(20), name: z.string().trim().min(2).max(120), unit: z.string().trim().min(1).max(40), kcal: z.coerce.number().int().min(0).max(10000), p: z.coerce.number().min(0).max(1000), c: z.coerce.number().min(0).max(1000), f: z.coerce.number().min(0).max(1000) })
router.get('/foods', wrap(async (_req, res) => res.json(await Food.findAll({ order: [['name', 'ASC']] }))))
router.post('/foods', wrap(async (req, res) => res.status(201).json(await Food.create(foodSchema.parse(req.body)))))
router.put('/foods/:id', wrap(async (req, res) => { const item = await idOr404(Food, positiveId.parse(req.params.id), 'Alimento'); await item.update(foodSchema.partial().parse(req.body)); res.json(item) }))
router.delete('/foods/:id', wrap(async (req, res) => { const item = await idOr404(Food, positiveId.parse(req.params.id), 'Alimento'); await item.destroy(); res.status(204).end() }))

const tipSchema = z.object({ text: z.string().trim().min(5).max(240) })
router.get('/tips', wrap(async (_req, res) => res.json(await Tip.findAll({ order: [['id', 'ASC']] }))))
router.post('/tips', wrap(async (req, res) => res.status(201).json(await Tip.create(tipSchema.parse(req.body)))))
router.put('/tips/:id', wrap(async (req, res) => { const item = await idOr404(Tip, positiveId.parse(req.params.id), 'Dica'); await item.update(tipSchema.parse(req.body)); res.json(item) }))
router.delete('/tips/:id', wrap(async (req, res) => { const item = await idOr404(Tip, positiveId.parse(req.params.id), 'Dica'); await item.destroy(); res.status(204).end() }))

const challengeSchema = z.object({ key: z.string().trim().min(1).max(20), title: z.string().trim().min(2).max(120), description: z.string().trim().min(5).max(240), days: z.coerce.number().int().positive().max(365), image: z.string().max(400).default('') })
router.get('/challenges', wrap(async (_req, res) => res.json(await Challenge.findAll({ order: [['id', 'ASC']] }))))
router.post('/challenges', wrap(async (req, res) => res.status(201).json(await Challenge.create(challengeSchema.parse(req.body)))))
router.put('/challenges/:id', wrap(async (req, res) => { const item = await idOr404(Challenge, positiveId.parse(req.params.id), 'Desafio'); await item.update(challengeSchema.partial().parse(req.body)); res.json(item) }))
router.delete('/challenges/:id', wrap(async (req, res) => { const item = await idOr404(Challenge, positiveId.parse(req.params.id), 'Desafio'); await item.destroy(); res.status(204).end() }))

router.get('/posts', wrap(async (req, res) => {
  const { page, pageSize } = pageQuery.parse(req.query)
  const { rows, count } = await Post.findAndCountAll({ include: [{ model: User, as: 'author', attributes: ['id', 'name', 'email'] }, { model: Comment, as: 'comments', attributes: ['id', 'text', 'createdAt'] }], order: [['createdAt', 'DESC']], limit: pageSize, offset: (page - 1) * pageSize, distinct: true })
  res.json(paginated(rows.map((p) => ({ id: p.id, kind: p.kind, text: p.text, createdAt: p.createdAt, author: p.author, comments: p.comments })), count, page, pageSize))
}))
router.delete('/posts/:id', wrap(async (req, res) => { const post = await idOr404(Post, positiveId.parse(req.params.id), 'Publicação'); await post.destroy(); res.status(204).end() }))
router.delete('/comments/:id', wrap(async (req, res) => { const comment = await idOr404(Comment, positiveId.parse(req.params.id), 'Comentário'); await comment.destroy(); res.status(204).end() }))

router.get('/messages', wrap(async (req, res) => {
  const { page, pageSize } = pageQuery.parse(req.query)
  const read = z.enum(['true', 'false']).optional().parse(req.query.read)
  const where = read === undefined ? {} : { isRead: read === 'true' }
  const { rows, count } = await ContactMessage.findAndCountAll({ where, order: [['createdAt', 'DESC']], limit: pageSize, offset: (page - 1) * pageSize })
  res.json(paginated(rows, count, page, pageSize))
}))
router.patch('/messages/:id', wrap(async (req, res) => { const item = await idOr404(ContactMessage, positiveId.parse(req.params.id), 'Mensagem'); const { isRead } = z.object({ isRead: z.boolean() }).parse(req.body); await item.update({ isRead }); res.json(item) }))
router.delete('/messages/:id', wrap(async (req, res) => { const item = await idOr404(ContactMessage, positiveId.parse(req.params.id), 'Mensagem'); await item.destroy(); res.status(204).end() }))

export default router
