import { Router } from 'express'
import { z } from 'zod'
import {
  sequelize, User, Profile, Post, PostLike, Comment, Challenge, ChallengeParticipation, Notification,
} from '../models/index.js'
import { requireAuth } from '../middleware/auth.js'
import { HttpError, wrap } from '../middleware/errors.js'
import { relativeTime } from '../lib.js'

const router = Router()
router.use(['/posts', '/challenges', '/leaderboard'], requireAuth)

async function serializePosts(where, me) {
  const posts = await Post.findAll({
    where, order: [['createdAt', 'DESC'], ['id', 'DESC']], limit: 50,
    include: [
      { model: User, as: 'author', attributes: ['id', 'name', 'role'], include: [{ model: Profile, attributes: ['level'] }] },
      { model: Comment, as: 'comments', include: [{ model: User, as: 'author', attributes: ['name'] }] },
    ],
  })
  const ids = posts.map((p) => p.id)
  const likes = ids.length ? await PostLike.findAll({ where: { PostId: ids } }) : []
  return posts.map((p) => {
    const mine = p.author.id === me.id
    const roleLabel = mine ? 'Tu' : p.author.role === 'coach' ? 'Coach MOVIA' : p.author.Profile?.level ? `Nível ${p.author.Profile.level}` : 'Membro'
    const pl = likes.filter((l) => l.PostId === p.id)
    return {
      id: String(p.id), author: p.author.name, role: roleLabel, time: relativeTime(p.createdAt), kind: p.kind, text: p.text,
      ...(p.image ? { image: p.image } : {}), likes: pl.length, liked: pl.some((l) => l.UserId === me.id),
      comments: p.comments.sort((a, b) => a.id - b.id).map((c) => ({ id: String(c.id), author: c.author.name, text: c.text })),
    }
  })
}
const one = async (id, me) => (await serializePosts({ id }, me))[0]

/** GET /api/posts */
router.get('/posts', wrap(async (req, res) => res.json(await serializePosts({}, req.user))))

/** POST /api/posts */
router.post('/posts', wrap(async (req, res) => {
  const data = z.object({ kind: z.enum(['Conquista', 'Treino', 'Refeição', 'Dica']), text: z.string().trim().min(5, 'Escreve pelo menos 5 caracteres.').max(280) }).parse(req.body)
  const post = await Post.create({ ...data, UserId: req.user.id })
  res.status(201).json(await one(post.id, req.user))
}))

const loadPost = async (id) => {
  const post = await Post.findByPk(id)
  if (!post) throw new HttpError(404, 'Publicação não encontrada.')
  return post
}

/** POST /api/posts/:id/like — alterna o gosto do utilizador */
router.post('/posts/:id/like', wrap(async (req, res) => {
  const post = await loadPost(req.params.id)
  const where = { UserId: req.user.id, PostId: post.id }
  const existing = await PostLike.findOne({ where })
  if (existing) await existing.destroy()
  else {
    await PostLike.create(where)
    if (post.UserId !== req.user.id) await Notification.create({ UserId: post.UserId, title: `${req.user.name.split(' ')[0]} gostou da tua publicação`, text: 'A tua partilha recebeu um novo gosto.', kind: 'comunidade' })
  }
  res.json(await one(post.id, req.user))
}))

/** POST /api/posts/:id/comments */
router.post('/posts/:id/comments', wrap(async (req, res) => {
  const post = await loadPost(req.params.id)
  const { text } = z.object({ text: z.string().trim().min(1).max(280) }).parse(req.body)
  await Comment.create({ text, PostId: post.id, UserId: req.user.id })
  res.status(201).json(await one(post.id, req.user))
}))

/** DELETE /api/posts/:id — só o autor (ou admin) */
router.delete('/posts/:id', wrap(async (req, res) => {
  const post = await loadPost(req.params.id)
  if (post.UserId !== req.user.id && req.user.role !== 'admin') throw new HttpError(403, 'Só podes apagar as tuas publicações.')
  await post.destroy()
  res.status(204).end()
}))

async function serializeChallenges(me) {
  const list = await Challenge.findAll({ order: [['id', 'ASC']], include: [{ model: ChallengeParticipation }] })
  return list.map((c) => {
    const mine = c.ChallengeParticipations.find((p) => p.UserId === me.id)
    return { id: String(c.id), title: c.title, desc: c.description, days: c.days, image: c.image, participants: c.ChallengeParticipations.length, joined: !!mine, progress: mine?.progress ?? 0 }
  })
}

/** GET /api/challenges */
router.get('/challenges', wrap(async (req, res) => res.json(await serializeChallenges(req.user))))

/** POST /api/challenges/:id/join — entra ou sai do desafio */
router.post('/challenges/:id/join', wrap(async (req, res) => {
  const challenge = await Challenge.findByPk(req.params.id)
  if (!challenge) throw new HttpError(404, 'Desafio não encontrado.')
  await sequelize.transaction(async (t) => {
    const where = { UserId: req.user.id, ChallengeId: challenge.id }
    const p = await ChallengeParticipation.findOne({ where, transaction: t })
    if (p) await p.destroy({ transaction: t })
    else await ChallengeParticipation.create({ ...where, progress: 1 }, { transaction: t })
  })
  res.json((await serializeChallenges(req.user)).find((c) => c.id === String(challenge.id)))
}))

/** GET /api/leaderboard — ranking dos 5 utilizadores com mais minutos activos nos últimos 7 dias */
router.get('/leaderboard', wrap(async (req, res) => {
  const since = new Date(); since.setUTCDate(since.getUTCDate() - 6)
  const [rows] = await sequelize.query(
    'SELECT u.id AS id, u.name AS name, SUM(a.minutes) AS points FROM activity_days a JOIN users u ON u.id = a.UserId WHERE a.date >= :since GROUP BY u.id, u.name ORDER BY points DESC LIMIT 5',
    { replacements: { since: since.toISOString().slice(0, 10) } },
  )
  res.json(rows.map((r) => ({ name: r.name, points: Number(r.points), me: r.id === req.user.id })))
}))

export default router
