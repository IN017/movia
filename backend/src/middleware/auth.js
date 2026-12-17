import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { User } from '../models/index.js'
import { HttpError, wrap } from './errors.js'

export const signToken = (user) => jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: env.jwtExpires })

/** Exige "Authorization: Bearer <token>" válido e carrega o utilizador em req.user. */
export const requireAuth = wrap(async (req, _res, next) => {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) throw new HttpError(401, 'Sessão em falta. Inicia sessão.')
  let payload
  try {
    payload = jwt.verify(token, env.jwtSecret)
  } catch {
    throw new HttpError(401, 'Sessão inválida ou expirada.')
  }
  const user = await User.findByPk(payload.sub)
  if (!user) throw new HttpError(401, 'Utilizador não existe.')
  req.user = user
  next()
})

export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return next(new HttpError(403, 'Sem permissão.'))
  next()
}
