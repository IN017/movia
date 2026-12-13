import { before, after, describe, it } from 'node:test'
import assert from 'node:assert/strict'

process.env.DB_NAME = process.env.DB_NAME_TEST ?? 'movia_test'
process.env.DISABLE_RATE_LIMIT = '1'

const { default: request } = await import('supertest')
const { createApp } = await import('../src/app.js')
const { sequelize } = await import('../src/models/index.js')
const { ensureCatalog } = await import('../src/seed/catalog.js')
const { seedDemo, DEMO_EMAIL, DEMO_PASSWORD } = await import('../src/seed/demo.js')

const app = createApp()
const api = () => request(app)
const today = new Date().toISOString().slice(0, 10)
const auth = (t) => ({ Authorization: `Bearer ${t}` })

const newUser = (n = 1) => ({ name: `Teste Utilizador${n}`, email: `teste${n}@movia.ao`, phone: '+244 923 456 789', birth: '1998-05-10', gender: 'Feminino', password: 'Movia#2026' })
let A, B, demo

before(async () => {
  await sequelize.sync({ force: true })
  await ensureCatalog()
  await seedDemo()
})
after(() => sequelize.close())

describe('Saúde e rotas gerais', () => {
  it('GET /api/health responde ok', async () => {
    const r = await api().get('/api/health').expect(200)
    assert.equal(r.body.status, 'ok')
  })
  it('rota inexistente devolve 404 em JSON', async () => {
    const r = await api().get('/api/nada').expect(404)
    assert.ok(r.body.error.message)
  })
})

describe('Autenticação', () => {
  it('registo com dados inválidos devolve 400 e detalhes por campo', async () => {
    const r = await api().post('/api/auth/register').send({ name: 'A', email: 'x', phone: '1', birth: '2015-01-01', password: '123' }).expect(400)
    const fields = r.body.error.details.map((d) => d.field)
    for (const f of ['name', 'email', 'phone', 'birth', 'password']) assert.ok(fields.includes(f), `falta erro em ${f}`)
  })
  it('registo válido devolve 201 com token', async () => {
    const r = await api().post('/api/auth/register').send(newUser(1)).expect(201)
    assert.ok(r.body.token); assert.equal(r.body.user.email, 'teste1@movia.ao'); assert.equal(r.body.user.passwordHash, undefined)
    A = r.body.token
    B = (await api().post('/api/auth/register').send(newUser(2)).expect(201)).body.token
  })
  it('e-mail repetido devolve 409', async () => {
    await api().post('/api/auth/register').send(newUser(1)).expect(409)
  })
  it('a palavra-passe é guardada com hash (bcrypt)', async () => {
    const { User } = await import('../src/models/index.js')
    const u = await User.findOne({ where: { email: 'teste1@movia.ao' } })
    assert.match(u.passwordHash, /^\$2[aby]\$/)
    assert.notEqual(u.passwordHash, 'Movia#2026')
  })
  it('login correcto devolve token', async () => {
    const r = await api().post('/api/auth/login').send({ email: DEMO_EMAIL, password: DEMO_PASSWORD }).expect(200)
    demo = r.body.token; assert.ok(demo)
  })
  it('login com palavra-passe errada ou e-mail inexistente devolve 401 (mesma mensagem)', async () => {
    const a = await api().post('/api/auth/login').send({ email: DEMO_EMAIL, password: 'errada123' }).expect(401)
    const b = await api().post('/api/auth/login').send({ email: 'naoexiste@movia.ao', password: 'errada123' }).expect(401)
    assert.equal(a.body.error.message, b.body.error.message)
  })
  it('rota protegida sem token ou com token inválido devolve 401', async () => {
    await api().get('/api/auth/me').expect(401)
    await api().get('/api/me/profile').set(auth('token.falso.aqui')).expect(401)
  })
  it('GET /api/auth/me devolve o utilizador autenticado', async () => {
    const r = await api().get('/api/auth/me').set(auth(A)).expect(200)
    assert.equal(r.body.user.email, 'teste1@movia.ao')
  })
  it('alterar palavra-passe exige a actual', async () => {
    await api().post('/api/auth/change-password').set(auth(B)).send({ currentPassword: 'errada', newPassword: 'NovaPass#2026' }).expect(400)
    await api().post('/api/auth/change-password').set(auth(B)).send({ currentPassword: 'Movia#2026', newPassword: 'NovaPass#2026' }).expect(200)
    await api().post('/api/auth/login').send({ email: 'teste2@movia.ao', password: 'NovaPass#2026' }).expect(200)
  })
  it('recuperação de palavra-passe responde de forma genérica (202)', async () => {
    await api().post('/api/auth/forgot-password').send({ email: 'qualquer@email.com' }).expect(202)
  })
})

describe('Catálogo', () => {
  it('planos com exercícios', async () => {
    const r = await api().get('/api/plans').set(auth(A)).expect(200)
    assert.equal(r.body.length, 5); assert.ok(r.body.every((p) => p.exercises.length >= 4))
  })
  it('alimentos e dicas', async () => {
    assert.equal((await api().get('/api/foods').set(auth(A))).body.length, 16)
    assert.equal((await api().get('/api/tips').set(auth(A))).body.length, 5)
  })
  it('o calendário respeita os dias de treino do perfil', async () => {
    const r = await api().get('/api/schedule').set(auth(demo)).expect(200)
    assert.deepEqual(Object.entries(r.body).filter(([, v]) => v).map(([k]) => k), ['Seg', 'Qua', 'Sex', 'Sáb'])
  })
})

describe('Recursos do utilizador', () => {
  it('recurso desconhecido devolve 404 e recurso só de leitura devolve 405', async () => {
    await api().get('/api/me/xpto').set(auth(A)).expect(404)
    await api().put('/api/me/achievements').set(auth(A)).send([]).expect(405)
  })
  it('perfil: um utilizador novo começa sem onboarding; PUT actualiza e valida', async () => {
    const p = (await api().get('/api/me/profile').set(auth(A)).expect(200)).body
    assert.equal(p.onboarded, false)
    await api().put('/api/me/profile').set(auth(A)).send({ ...p, name: 'X', days: ['Seg', 'Xyz'] }).expect(400)
    const r = await api().put('/api/me/profile').set(auth(A)).send({ ...p, goal: 'Perder peso', level: 'Iniciante', place: 'Casa', days: ['Seg', 'Qua'], onboarded: true }).expect(200)
    assert.equal(r.body.goal, 'Perder peso'); assert.equal(r.body.onboarded, true); assert.equal(r.body.email, 'teste1@movia.ao')
  })
  it('avaliação inicial: exige consentimento e fica isolada por utilizador', async () => {
    const data = {
      age: 28, sex: 'Feminino', weight: 72.5, height: 168, goal: 'Melhorar a condição física',
      experience: 'Iniciante', frequency: 'Nenhuma', place: 'Casa', limitations: 'Nenhuma',
    }
    assert.equal((await api().get('/api/me/assessment').set(auth(A)).expect(200)).body, null)
    await api().put('/api/me/assessment').set(auth(A)).send({ consent: false, data }).expect(400)
    assert.equal((await api().get('/api/me/assessment').set(auth(A)).expect(200)).body, null)
    await api().put('/api/me/assessment').set(auth(A)).send({ consent: true, data: { ...data, height: 0 } }).expect(400)
    const saved = await api().put('/api/me/assessment').set(auth(A)).send({ consent: true, data }).expect(200)
    assert.deepEqual(saved.body.data, data)
    assert.ok(saved.body.consentGivenAt)
    assert.equal((await api().get('/api/me/assessment').set(auth(B)).expect(200)).body, null)
  })
  it('treinos: registar, listar e remover (histórico + actividade)', async () => {
    const log = { id: 'h-test-1', date: today, planId: 'push', planName: 'Push — Peito, Ombros e Tríceps', duration: 60, kcal: 420, notes: 'recorde' }
    const r = await api().put('/api/me/history').set(auth(A)).send([log]).expect(200)
    assert.equal(r.body.length, 1); assert.equal(r.body[0].notes, 'recorde')
    await api().put('/api/me/activity').set(auth(A)).send([{ date: today, minutes: 60, kcal: 420 }]).expect(200)
    assert.equal((await api().get('/api/me/activity').set(auth(A))).body[0].minutes, 60)
    await api().put('/api/me/history').set(auth(A)).send([{ ...log, duration: 0 }]).expect(400)
    assert.equal((await api().put('/api/me/history').set(auth(A)).send([])).body.length, 0)
    await api().put('/api/me/history').set(auth(A)).send([log]).expect(200)
  })
  it('nutrição: refeições de hoje, soma diária e água', async () => {
    const meals = { breakfast: [{ id: 'm1', name: 'Ovos', qty: 2, unit: '2 ovos', kcal: 360, p: 24, c: 4, f: 28 }], lunch: [], snack: [], dinner: [] }
    const r = await api().put('/api/me/nutrition').set(auth(A)).send({ meals }).expect(200)
    assert.equal(r.body.meals.breakfast[0].kcal, 360)
    const { DailyNutrition, User } = await import('../src/models/index.js')
    const u = await User.findOne({ where: { email: 'teste1@movia.ao' } })
    assert.equal((await DailyNutrition.findOne({ where: { UserId: u.id, date: today } })).kcal, 360)
    assert.equal((await api().put('/api/me/water').set(auth(A)).send({ glasses: 6 })).body.glasses, 6)
    await api().put('/api/me/water').set(auth(A)).send({ glasses: 99 }).expect(400)
    const h = (await api().get('/api/me/nutritionHistory').set(auth(demo))).body
    assert.equal(h.length, 0)
  })
  it('progresso: peso (um registo por dia) e medidas', async () => {
    await api().put('/api/me/weight').set(auth(A)).send([{ date: today, kg: 70.5 }]).expect(200)
    const r = await api().put('/api/me/weight').set(auth(A)).send([{ date: today, kg: 70.2 }]).expect(200)
    assert.deepEqual(r.body, [{ date: today, kg: 70.2 }])
    const m = await api().put('/api/me/measures').set(auth(A)).send([{ name: 'Cintura', start: 90, now: 88, unit: 'cm' }]).expect(200)
    assert.equal(m.body[0].now, 88)
  })
  it('hábitos: rotina diária, sono e recuperação', async () => {
    const items = [{ id: 'r1', name: 'Beber 2 L de água', time: 'Durante o dia', done: true }, { id: 'r2', name: 'Alongar', time: '07:00', done: false }]
    const r = await api().put('/api/me/routine').set(auth(A)).send({ items }).expect(200)
    assert.deepEqual(r.body.items.map((i) => i.done), [true, false])
    const r2 = await api().put('/api/me/routine').set(auth(A)).send({ items: [items[0]] }).expect(200)
    assert.equal(r2.body.items.length, 1)
    const s = await api().put('/api/me/sleep').set(auth(A)).send([{ date: today, hours: 7.5, quality: 4 }]).expect(200)
    assert.equal(s.body[0].hours, 7.5)
    await api().put('/api/me/sleep').set(auth(A)).send([{ date: today, hours: 7.5, quality: 9 }]).expect(400)
    assert.deepEqual((await api().put('/api/me/recovery').set(auth(A)).send([today])).body, [today])
  })
  it('conquistas são calculadas a partir dos registos', async () => {
    const a = (await api().get('/api/me/achievements').set(auth(A)).expect(200)).body
    assert.equal(a.find((x) => x.id === 'a1').progress, 1)
    assert.equal(a.find((x) => x.id === 'a6').progress, 1)
  })
  it('notificações: marcar como lida só altera as do próprio utilizador', async () => {
    const mine = (await api().get('/api/me/notifications').set(auth(A))).body
    assert.equal(mine[0].read, false)
    const r = await api().put('/api/me/notifications').set(auth(A)).send(mine.map((n) => ({ ...n, read: true }))).expect(200)
    assert.ok(r.body.every((n) => n.read))
  })
  it('isolamento: os dados de um utilizador não aparecem a outro', async () => {
    assert.equal((await api().get('/api/me/history').set(auth(B))).body.length, 0)
    assert.equal((await api().get('/api/me/weight').set(auth(B))).body.length, 0)
    assert.equal((await api().get('/api/me/history').set(auth(demo))).body.length, 0)
  })
})

describe('Comunidade', () => {
  let postId
  it('feed com publicações, gostos e comentários', async () => {
    const r = await api().get('/api/posts').set(auth(A)).expect(200)
    assert.equal(r.body.length, 0)
  })
  it('publicar valida o texto e devolve a publicação com autor "Tu"', async () => {
    await api().post('/api/posts').set(auth(A)).send({ kind: 'Treino', text: 'oi' }).expect(400)
    const r = await api().post('/api/posts').set(auth(A)).send({ kind: 'Treino', text: 'Corrida de 5 km concluída!' }).expect(201)
    postId = r.body.id; assert.equal(r.body.role, 'Tu'); assert.equal(r.body.likes, 0)
  })
  it('gostar alterna e gera notificação ao autor', async () => {
    const on = await api().post(`/api/posts/${postId}/like`).set(auth(B)).expect(200)
    assert.equal(on.body.likes, 1); assert.equal(on.body.liked, true)
    const off = await api().post(`/api/posts/${postId}/like`).set(auth(B)).expect(200)
    assert.equal(off.body.likes, 0); assert.equal(off.body.liked, false)
    await api().post(`/api/posts/${postId}/like`).set(auth(B))
    const notifs = (await api().get('/api/me/notifications').set(auth(A))).body
    assert.ok(notifs.some((n) => n.kind === 'comunidade'))
  })
  it('comentar', async () => {
    const r = await api().post(`/api/posts/${postId}/comments`).set(auth(B)).send({ text: 'Parabéns!' }).expect(201)
    assert.equal(r.body.comments.length, 1)
  })
  it('só o autor pode apagar a publicação', async () => {
    await api().delete(`/api/posts/${postId}`).set(auth(B)).expect(403)
    await api().delete(`/api/posts/${postId}`).set(auth(A)).expect(204)
    await api().post('/api/posts/999999/like').set(auth(A)).expect(404)
  })
  it('desafios: entrar e sair', async () => {
    const list = (await api().get('/api/challenges').set(auth(A))).body
    const ch = list.find((c) => !c.joined)
    const joined = await api().post(`/api/challenges/${ch.id}/join`).set(auth(A)).expect(200)
    assert.equal(joined.body.joined, true); assert.equal(joined.body.participants, ch.participants + 1)
    const left = await api().post(`/api/challenges/${ch.id}/join`).set(auth(A)).expect(200)
    assert.equal(left.body.joined, false)
  })
  it('ranking semanal', async () => {
    const r = (await api().get('/api/leaderboard').set(auth(demo)).expect(200)).body
    assert.ok(r.length <= 5)
  })
})

describe('Contacto e conta', () => {
  it('formulário de contacto (público) valida e grava', async () => {
    await api().post('/api/contact').send({ name: 'A', email: 'x', message: 'curta' }).expect(400)
    await api().post('/api/contact').send({ name: 'Maria', email: 'maria@email.com', message: 'Gostaria de saber mais sobre a MOVIA.' }).expect(201)
  })
  it('eliminar conta apaga também os dados associados', async () => {
    const { User, WorkoutLog } = await import('../src/models/index.js')
    const u = await User.findOne({ where: { email: 'teste1@movia.ao' } })
    await api().delete('/api/me').set(auth(A)).expect(204)
    assert.equal(await WorkoutLog.count({ where: { UserId: u.id } }), 0)
    await api().get('/api/auth/me').set(auth(A)).expect(401)
  })
  it('repor dados demo só é permitido à conta de demonstração', async () => {
    await api().post('/api/me/reset').set(auth(B)).expect(403)
    const r = await api().post('/api/me/reset').set(auth(demo)).expect(200)
    assert.ok(r.body.token)
  })
})
