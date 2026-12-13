import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import rateLimit from 'express-rate-limit'
import { env } from '../config/env.js'
import { sequelize, User, Profile, Notification } from '../models/index.js'
import { requireAuth, signToken } from '../middleware/auth.js'
import { HttpError, wrap } from '../middleware/errors.js'
import { publicUser } from '../lib.js'

const router = Router()

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false,
  skip: () => !env.rateLimit,
  message: { error: { message: 'Demasiadas tentativas. Tenta novamente dentro de alguns minutos.' } },
})

const password = z.string().min(8, 'Mínimo de 8 caracteres.').max(72)

const registerSchema = z.object({
  name: z.string().trim().min(3, 'Indica o nome completo.').max(120).refine((v) => v.split(/\s+/).length >= 2, 'Indica nome e apelido.'),
  email: z.string().trim().toLowerCase().email('E-mail inválido.').max(160),
  phone: z.string().trim().regex(/^\+?[0-9 ]{9,15}$/, 'Telefone inválido.'),
  birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.').refine((v) => {
    const age = (Date.now() - new Date(v).getTime()) / 31557600000
    return age >= 16 && age <= 100
  }, 'Tens de ter entre 16 e 100 anos.'),
  gender: z.enum(['', 'Feminino', 'Masculino', 'Outro']).default(''),
  password,
})

/** POST /api/auth/register */
router.post('/register', limiter, wrap(async (req, res) => {
  const data = registerSchema.parse(req.body)
  if (await User.findOne({ where: { email: data.email } })) throw new HttpError(409, 'Já existe uma conta com este e-mail.')
  const user = await sequelize.transaction(async (t) => {
    const u = await User.create({
      name: data.name, email: data.email, phone: data.phone, birth: data.birth, gender: data.gender,
      passwordHash: await bcrypt.hash(data.password, env.bcryptRounds),
    }, { transaction: t })
    await Profile.create({ UserId: u.id }, { transaction: t })
    await Notification.create({ UserId: u.id, title: 'Bem-vindo à MOVIA 👋', text: 'Completa o teu primeiro treino para desbloquear conquistas.', kind: 'lembrete' }, { transaction: t })
    return u
  })
  res.status(201).json({ token: signToken(user), user: publicUser(user) })
}))

/** POST /api/auth/login */
router.post('/login', limiter, wrap(async (req, res) => {
  const { email, password: pw } = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) }).parse(req.body)
  const user = await User.findOne({ where: { email } })
  // mensagem única para não revelar se o e-mail existe
  if (!user || !(await bcrypt.compare(pw, user.passwordHash))) throw new HttpError(401, 'E-mail ou palavra-passe incorrectos.')
  res.json({ token: signToken(user), user: publicUser(user) })
}))

/** GET /api/auth/me */
router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }))

/** POST /api/auth/change-password */
router.post('/change-password', requireAuth, limiter, wrap(async (req, res) => {
  const { currentPassword, newPassword } = z.object({ currentPassword: z.string().min(1), newPassword: password }).parse(req.body)
  if (!(await bcrypt.compare(currentPassword, req.user.passwordHash))) throw new HttpError(400, 'A palavra-passe actual está incorrecta.')
  await req.user.update({ passwordHash: await bcrypt.hash(newPassword, env.bcryptRounds) })
  res.json({ ok: true })
}))

/** POST /api/auth/forgot-password — resposta genérica (envio de e-mail por configurar). */
router.post('/forgot-password', limiter, wrap(async (req, res) => {
  z.object({ email: z.string().trim().email() }).parse(req.body)
  res.status(202).json({ ok: true, message: 'Se existir uma conta com este e-mail, serão enviadas as instruções.' })
}))

export default router
