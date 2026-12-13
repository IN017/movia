import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { HttpError, wrap } from '../middleware/errors.js'
import { readResource, resources, writeResource } from '../services/resources.js'
import { User } from '../models/index.js'
import { DEMO_EMAIL, seedDemo } from '../seed/demo.js'
import { signToken } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

const ensure = (name) => { if (!resources[name]) throw new HttpError(404, 'Recurso desconhecido.') }

/** GET /api/me/:resource */
router.get('/:resource', wrap(async (req, res) => {
  ensure(req.params.resource)
  res.json(await readResource(req.params.resource, req.user))
}))

/** PUT /api/me/:resource — substitui o estado do recurso (validado com zod) */
router.put('/:resource', wrap(async (req, res) => {
  ensure(req.params.resource)
  if (!resources[req.params.resource].put) throw new HttpError(405, 'Este recurso é só de leitura.')
  res.json(await writeResource(req.params.resource, req.user, req.body))
}))

/** POST /api/me/reset — repõe os dados de demonstração (só a conta demo) */
router.post('/reset', wrap(async (req, res) => {
  if (req.user.email !== DEMO_EMAIL) throw new HttpError(403, 'Só a conta de demonstração pode ser reposta.')
  const user = await seedDemo()
  res.json({ token: signToken(user) })
}))

/** DELETE /api/me — elimina a conta e todos os dados associados (ON DELETE CASCADE) */
router.delete('/', wrap(async (req, res) => {
  await User.destroy({ where: { id: req.user.id } })
  res.status(204).end()
}))

export default router
