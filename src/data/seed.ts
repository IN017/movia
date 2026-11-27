import { IMG, today } from '../lib/utils'

/* ───────── Tipos ───────── */
export type Muscle = 'Peito' | 'Costas' | 'Pernas' | 'Ombros' | 'Braços' | 'Core' | 'Cardio'
export type Exercise = { id: string; name: string; muscle: Muscle; sets: number; reps: string; rest: number; image: string; tip: string }
export type Plan = { id: string; name: string; focus: string; level: string; duration: number; kcal: number; image: string; exercises: Exercise[] }
export type WorkoutLog = { id: string; date: string; planId: string; planName: string; duration: number; kcal: number; notes?: string }
export type DayActivity = { date: string; minutes: number; kcal: number }
export type Food = { id: string; name: string; unit: string; kcal: number; p: number; c: number; f: number }
export type MealKey = 'breakfast' | 'lunch' | 'snack' | 'dinner'
export type MealItem = { id: string; name: string; qty: number; unit: string; kcal: number; p: number; c: number; f: number }
export type NutritionDay = { date: string; meals: Record<MealKey, MealItem[]> }
export type NutritionHist = { date: string; kcal: number; p: number; c: number; f: number }
export type Water = { date: string; glasses: number }
export type Weight = { date: string; kg: number }
export type Measure = { name: string; start: number; now: number; unit: string }
export type Achievement = { id: string; title: string; desc: string; progress: number; goal: number }
export type Routine = { date: string; items: { id: string; name: string; time: string; done: boolean }[]; history: Record<string, number> }
export type Sleep = { date: string; hours: number; quality: number }
export type Comment = { id: string; author: string; text: string }
export type Post = { id: string; author: string; role: string; time: string; text: string; kind: 'Conquista' | 'Treino' | 'Refeição' | 'Dica'; image?: string; likes: number; liked: boolean; comments: Comment[] }
export type Challenge = { id: string; title: string; desc: string; days: number; participants: number; joined: boolean; progress: number; image: string }
export type Profile = {
  name: string; email: string; phone: string; birth: string; gender: string; city: string; bio: string
  goal: string; level: string; place: string; days: string[]; minutes: number; wellbeing: string[]; sleepGoal: number; memberSince: string; onboarded: boolean
}
export type Notif = { id: string; title: string; text: string; time: string; read: boolean; kind: 'treino' | 'comunidade' | 'conquista' | 'lembrete' }

export type Store = {
  plans: Plan[]; schedule: Record<string, string | null>; history: WorkoutLog[]; activity: DayActivity[]
  foods: Food[]; nutrition: NutritionDay; nutritionHistory: NutritionHist[]; water: Water
  weight: Weight[]; measures: Measure[]; achievements: Achievement[]
  routine: Routine; sleep: Sleep[]; recovery: string[]
  posts: Post[]; challenges: Challenge[]; profile: Profile; notifications: Notif[]; tips: string[]
}
export type Key = keyof Store

/* ───────── Helpers ───────── */
const dayStr = (ago: number) => { const d = new Date(); d.setDate(d.getDate() - ago); return d.toISOString().slice(0, 10) }
function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const ex = (id: string, name: string, muscle: Muscle, sets: number, reps: string, rest: number, image: string, tip: string): Exercise => ({ id, name, muscle, sets, reps, rest, image, tip })

/* ───────── Planos de treino ───────── */
const plans: Plan[] = [
  { id: 'push', name: 'Push — Peito, Ombros e Tríceps', focus: 'Hipertrofia', level: 'Intermédio', duration: 60, kcal: 420, image: IMG.hero, exercises: [
    ex('e1', 'Supino reto com barra', 'Peito', 4, '8–10', 90, IMG.gym3, 'Escápulas juntas e pés firmes no chão.'),
    ex('e2', 'Supino inclinado com halteres', 'Peito', 3, '10–12', 75, IMG.gym2, 'Desce devagar, 3 segundos na fase excêntrica.'),
    ex('e3', 'Press militar sentado', 'Ombros', 4, '8–10', 90, IMG.train, 'Mantém o core activo, sem arquear a lombar.'),
    ex('e4', 'Elevações laterais', 'Ombros', 3, '12–15', 60, IMG.workout, 'Cotovelos ligeiramente flectidos.'),
    ex('e5', 'Extensão de tríceps na polia', 'Braços', 3, '12–15', 60, IMG.gym, 'Cotovelos colados ao tronco.'),
  ] },
  { id: 'pull', name: 'Pull — Costas e Bíceps', focus: 'Força e volume', level: 'Intermédio', duration: 55, kcal: 390, image: IMG.heroAlt, exercises: [
    ex('e6', 'Remada curvada com barra', 'Costas', 4, '8–10', 90, IMG.heroAlt, 'Costas neutras, puxa em direcção ao umbigo.'),
    ex('e7', 'Puxada na polia alta', 'Costas', 4, '10–12', 75, IMG.gym3, 'Peito para cima, cotovelos para baixo.'),
    ex('e8', 'Remada unilateral com haltere', 'Costas', 3, '10–12', 60, IMG.gym2, 'Evita rodar o tronco.'),
    ex('e9', 'Rosca directa com barra W', 'Braços', 3, '10–12', 60, IMG.train2, 'Sem balançar o corpo.'),
    ex('e10', 'Rosca martelo', 'Braços', 3, '12', 60, IMG.gym, 'Punhos neutros durante todo o movimento.'),
  ] },
  { id: 'legs', name: 'Pernas e Glúteos', focus: 'Força inferior', level: 'Intermédio', duration: 70, kcal: 520, image: IMG.gymWoman, exercises: [
    ex('e11', 'Agachamento livre', 'Pernas', 5, '5–8', 120, IMG.gym3, 'Joelhos alinhados com os pés, profundidade paralela.'),
    ex('e12', 'Leg press 45°', 'Pernas', 4, '10–12', 90, IMG.gym, 'Não bloqueies totalmente os joelhos.'),
    ex('e13', 'Peso morto romeno', 'Pernas', 4, '8–10', 90, IMG.heroAlt, 'Anca para trás, barra junto às pernas.'),
    ex('e14', 'Elevação de gémeos', 'Pernas', 4, '15', 45, IMG.workout, 'Pausa de 1 segundo no topo.'),
    ex('e15', 'Prancha abdominal', 'Core', 3, '45 s', 45, IMG.train2, 'Corpo em linha recta, glúteos contraídos.'),
  ] },
  { id: 'hiit', name: 'HIIT Cardio Explosivo', focus: 'Condição física', level: 'Todos os níveis', duration: 30, kcal: 360, image: IMG.run, exercises: [
    ex('e16', 'Burpees', 'Cardio', 4, '40 s', 20, IMG.run, 'Ritmo constante, aterra de forma suave.'),
    ex('e17', 'Mountain climbers', 'Core', 4, '40 s', 20, IMG.train2, 'Ancas baixas, joelhos rápidos.'),
    ex('e18', 'Saltos ao cone', 'Cardio', 4, '30 s', 30, IMG.workout, 'Aterragem na ponta dos pés.'),
    ex('e19', 'Corrida em esforço', 'Cardio', 6, '1 min', 60, IMG.run, 'Intervalos: 1 min forte / 1 min suave.'),
  ] },
  { id: 'home', name: 'Full Body em Casa', focus: 'Sem equipamento', level: 'Iniciante', duration: 35, kcal: 270, image: IMG.train2, exercises: [
    ex('e20', 'Flexões', 'Peito', 3, '10–15', 60, IMG.workout, 'Corpo em prancha, peito a tocar quase no chão.'),
    ex('e21', 'Agachamento livre (peso corporal)', 'Pernas', 4, '15', 45, IMG.gymWoman, 'Peso nos calcanhares.'),
    ex('e22', 'Avanços alternados', 'Pernas', 3, '12 / lado', 45, IMG.train, 'Tronco erguido, joelho da frente a 90°.'),
    ex('e23', 'Prancha lateral', 'Core', 3, '30 s / lado', 30, IMG.train2, 'Ancas elevadas, sem deixar cair.'),
  ] },
]
const schedule = { Seg: 'push', Ter: null, Qua: 'pull', Qui: null, Sex: 'legs', Sáb: 'hiit', Dom: null }

const foods: Food[] = [
  { id: 'f1', name: 'Ovos mexidos', unit: '2 ovos', kcal: 180, p: 12, c: 2, f: 14 },
  { id: 'f2', name: 'Aveia com leite', unit: '1 taça', kcal: 280, p: 11, c: 44, f: 6 },
  { id: 'f3', name: 'Pão integral', unit: '2 fatias', kcal: 160, p: 7, c: 28, f: 2 },
  { id: 'f4', name: 'Banana', unit: '1 un.', kcal: 105, p: 1, c: 27, f: 0 },
  { id: 'f5', name: 'Peito de frango grelhado', unit: '150 g', kcal: 248, p: 46, c: 0, f: 5 },
  { id: 'f6', name: 'Arroz branco cozido', unit: '150 g', kcal: 195, p: 4, c: 43, f: 0 },
  { id: 'f7', name: 'Feijão preto', unit: '100 g', kcal: 132, p: 9, c: 24, f: 1 },
  { id: 'f8', name: 'Batata-doce cozida', unit: '150 g', kcal: 135, p: 2, c: 31, f: 0 },
  { id: 'f9', name: 'Peixe grelhado (carapau)', unit: '150 g', kcal: 230, p: 32, c: 0, f: 11 },
  { id: 'f10', name: 'Funge de mandioca', unit: '150 g', kcal: 210, p: 1, c: 50, f: 0 },
  { id: 'f11', name: 'Salada mista', unit: '1 prato', kcal: 70, p: 3, c: 10, f: 2 },
  { id: 'f12', name: 'Iogurte grego natural', unit: '170 g', kcal: 100, p: 17, c: 6, f: 1 },
  { id: 'f13', name: 'Amendoim', unit: '30 g', kcal: 170, p: 7, c: 5, f: 14 },
  { id: 'f14', name: 'Shake de proteína', unit: '1 dose', kcal: 130, p: 25, c: 3, f: 2 },
  { id: 'f15', name: 'Abacate', unit: '½ un.', kcal: 160, p: 2, c: 9, f: 15 },
  { id: 'f16', name: 'Moamba de galinha (porção leve)', unit: '250 g', kcal: 340, p: 28, c: 12, f: 20 },
]
const item = (id: string, qty = 1): MealItem => { const f = foods.find((x) => x.id === id)!; return { id: id + '-' + Math.random().toString(36).slice(2, 6), name: f.name, qty, unit: f.unit, kcal: f.kcal * qty, p: f.p * qty, c: f.c * qty, f: f.f * qty } }

const tips = [
  'Dormir 7–9 horas melhora a recuperação muscular e regula o apetite.',
  'Distribui a proteína ao longo do dia: 25–40 g por refeição optimiza a síntese muscular.',
  'Bebe um copo de água antes de cada refeição — ajuda na hidratação e na saciedade.',
  'Aquece 5–10 minutos antes de treinar: mobilidade primeiro, carga depois.',
  'Progressão consistente vence intensidade pontual: aumenta a carga aos poucos.',
]

/* ───────── Geradores ───────── */
function genActivity(): DayActivity[] {
  const r = rng(7), out: DayActivity[] = []
  for (let i = 364; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i)
    const wd = d.getDay()
    const train = [1, 3, 5, 6].includes(wd)
    const skip = r() < 0.06
    const minutes = skip ? 0 : train ? Math.round(35 + r() * 45 + (364 - i) / 20) : Math.round(12 + r() * 14)
    out.push({ date: d.toISOString().slice(0, 10), minutes, kcal: Math.round(minutes * (6 + r() * 2)) })
  }
  return out
}
function genWeight(): Weight[] {
  const r = rng(21), out: Weight[] = []
  for (let i = 364; i >= 0; i--) out.push({ date: dayStr(i), kg: +(84.6 - (364 - i) * 0.0148 + (r() - 0.5) * 0.7).toFixed(1) })
  out[out.length - 1].kg = 79.2
  return out
}
function genSleep(): Sleep[] {
  const r = rng(5)
  return Array.from({ length: 14 }, (_, k) => ({ date: dayStr(13 - k), hours: +(6 + r() * 2.6).toFixed(1), quality: Math.max(2, Math.min(5, Math.round(2.5 + r() * 2.6))) }))
}
function genNutritionHist(): NutritionHist[] {
  const r = rng(11)
  return Array.from({ length: 7 }, (_, k) => { const kcal = Math.round(2150 + r() * 500); return { date: dayStr(7 - k), kcal, p: Math.round(130 + r() * 40), c: Math.round(230 + r() * 60), f: Math.round(55 + r() * 25) } })
}
function genRoutineHistory(): Record<string, number> {
  const r = rng(3), h: Record<string, number> = {}
  for (let i = 1; i <= 35; i++) h[dayStr(i)] = r() > 0.15 ? Math.round((0.5 + r() * 0.5) * 100) / 100 : 0.2
  return h
}

const history: WorkoutLog[] = [
  [1, 'pull', 55, 380], [3, 'push', 62, 430], [5, 'hiit', 32, 350], [6, 'legs', 70, 510], [8, 'pull', 54, 370], [10, 'push', 60, 415],
  [12, 'hiit', 30, 340], [13, 'legs', 72, 530], [15, 'pull', 56, 385], [17, 'push', 61, 420], [20, 'legs', 68, 500], [22, 'hiit', 31, 345],
].map(([ago, pid, dur, kcal], i) => {
  const p = plans.find((x) => x.id === pid)!
  return { id: 'h' + i, date: dayStr(ago as number), planId: p.id, planName: p.name, duration: dur as number, kcal: kcal as number }
})

const demoProfile = (): Profile => ({
  name: 'Carlos Mendes', email: 'demo@movia.ao', phone: '+244 923 456 789', birth: '1996-04-18', gender: 'Masculino', city: 'Luanda, Angola',
  bio: 'Treino 4× por semana. A construir força e consistência, um dia de cada vez.', goal: 'Ganhar massa muscular', level: 'Intermédio', place: 'Ginásio',
  days: ['Seg', 'Qua', 'Sex', 'Sáb'], minutes: 60, wellbeing: ['Dormir 8 h', 'Beber 2 L de água', 'Alongar 10 min'], sleepGoal: 8, memberSince: dayStr(210), onboarded: true,
})

const seeds: { [K in Key]: (demo: boolean) => Store[K] } = {
  plans: () => plans,
  schedule: () => schedule,
  foods: () => foods,
  tips: () => tips,
  history: (d) => (d ? history : []),
  activity: (d) => (d ? genActivity() : []),
  nutrition: (d) => ({ date: today(), meals: d
    ? { breakfast: [item('f2'), item('f1'), item('f4')], lunch: [item('f5'), item('f6'), item('f7'), item('f11')], snack: [item('f12'), item('f13')], dinner: [] }
    : { breakfast: [], lunch: [], snack: [], dinner: [] } }),
  nutritionHistory: (d) => (d ? genNutritionHist() : []),
  water: (d) => ({ date: today(), glasses: d ? 5 : 0 }),
  weight: (d) => (d ? genWeight() : []),
  measures: (d) => (d ? [
    { name: 'Peito', start: 98, now: 102, unit: 'cm' }, { name: 'Cintura', start: 88, now: 83, unit: 'cm' },
    { name: 'Braço', start: 33, now: 36.5, unit: 'cm' }, { name: 'Coxa', start: 56, now: 59, unit: 'cm' }, { name: 'Ancas', start: 98, now: 96, unit: 'cm' },
  ] : []),
  achievements: (d) => [
    { id: 'a1', title: 'Primeiro treino', desc: 'Regista o teu primeiro treino', progress: d ? 1 : 0, goal: 1 },
    { id: 'a2', title: 'Semana perfeita', desc: '4 treinos numa semana', progress: d ? 4 : 0, goal: 4 },
    { id: 'a3', title: 'Maratona de hábitos', desc: '30 dias de rotina cumprida', progress: d ? 24 : 0, goal: 30 },
    { id: 'a4', title: '-5 kg', desc: 'Perde ou ganha 5 kg rumo ao objectivo', progress: d ? 5 : 0, goal: 5 },
    { id: 'a5', title: 'Hidratação total', desc: '7 dias seguidos com 8 copos', progress: d ? 4 : 0, goal: 7 },
    { id: 'a6', title: '100 treinos', desc: 'Completa 100 treinos na MOVIA', progress: d ? 63 : 0, goal: 100 },
  ],
  routine: (d) => ({ date: today(), history: d ? genRoutineHistory() : {}, items: [
    { id: 'r1', name: 'Beber 2 L de água', time: 'Durante o dia', done: d },
    { id: 'r2', name: 'Alongamentos matinais', time: '07:00', done: d },
    { id: 'r3', name: 'Caminhar 8 000 passos', time: 'Durante o dia', done: false },
    { id: 'r4', name: 'Refeições dentro do plano', time: 'Durante o dia', done: false },
    { id: 'r5', name: 'Sem ecrãs 30 min antes de dormir', time: '22:00', done: false },
    { id: 'r6', name: 'Dormir antes das 23:00', time: '23:00', done: false },
  ] }),
  sleep: (d) => (d ? genSleep() : []),
  recovery: (d) => (d ? [dayStr(2), dayStr(4), dayStr(7), dayStr(9)] : []),
  posts: () => [
    { id: 'p1', author: 'Mariana Tavares', role: 'Nível Avançado', time: 'há 25 min', kind: 'Conquista', text: 'Novo recorde pessoal: agachamento 100 kg × 5! 8 meses de consistência a dar frutos. 💪', image: IMG.gym3, likes: 42, liked: false, comments: [{ id: 'c1', author: 'João Pedro', text: 'Monstra! Parabéns!' }] },
    { id: 'p2', author: 'Edson Kiala', role: 'Nível Intermédio', time: 'há 2 h', kind: 'Treino', text: 'Corrida de 8 km pela Marginal ao nascer do sol. Nada bate isto.', image: IMG.run, likes: 31, liked: true, comments: [] },
    { id: 'p3', author: 'Beatriz Gomes', role: 'Nível Iniciante', time: 'há 5 h', kind: 'Refeição', text: 'Bowl de frango, arroz, feijão e salada. Simples, barato e com 45 g de proteína.', image: IMG.bowl, likes: 58, liked: false, comments: [{ id: 'c2', author: 'Edson Kiala', text: 'Receita por favor!' }, { id: 'c3', author: 'Ana Silva', text: 'Ficou lindo 😍' }] },
    { id: 'p4', author: 'Treinador Paulo', role: 'Coach MOVIA', time: 'ontem', kind: 'Dica', text: 'Dica rápida: dorme pelo menos 7 horas. O músculo cresce durante o descanso, não no ginásio.', likes: 96, liked: false, comments: [] },
  ],
  challenges: () => [
    { id: 'ch1', title: '30 dias a mover', desc: 'Pelo menos 30 minutos de actividade por dia durante 30 dias.', days: 30, participants: 1284, joined: true, progress: 18, image: IMG.run },
    { id: 'ch2', title: 'Desafio 2 L de água', desc: 'Bate a meta de hidratação 14 dias seguidos.', days: 14, participants: 856, joined: false, progress: 0, image: IMG.salad },
    { id: 'ch3', title: 'Semana sem açúcar', desc: 'Elimina açúcares adicionados durante 7 dias.', days: 7, participants: 612, joined: false, progress: 0, image: IMG.food },
    { id: 'ch4', title: '10 000 passos', desc: 'Atinge 10 000 passos todos os dias durante 21 dias.', days: 21, participants: 973, joined: false, progress: 0, image: IMG.heroAlt },
  ],
  profile: (d) => (d ? demoProfile() : { ...demoProfile(), name: '', email: '', phone: '', birth: '', gender: '', city: '', bio: '', onboarded: false, memberSince: today() }),
  notifications: (d) => (d ? [
    { id: 'n1', title: 'Treino de hoje à tua espera', text: 'Tens um treino agendado para hoje. Vamos a isso!', time: 'há 10 min', read: false, kind: 'treino' },
    { id: 'n2', title: 'Mariana gostou da tua publicação', text: 'A tua partilha recebeu um novo gosto.', time: 'há 1 h', read: false, kind: 'comunidade' },
    { id: 'n3', title: 'Nova conquista desbloqueada', text: 'Semana perfeita — 4 treinos concluídos!', time: 'ontem', read: false, kind: 'conquista' },
    { id: 'n4', title: 'Hora de beber água', text: 'Ainda faltam 3 copos para a tua meta diária.', time: 'ontem', read: true, kind: 'lembrete' },
    { id: 'n5', title: 'Desafio “30 dias a mover”', text: 'Estás no dia 18 de 30. Continua!', time: 'há 2 dias', read: true, kind: 'comunidade' },
  ] : [
    { id: 'n0', title: 'Bem-vindo à MOVIA 👋', text: 'Completa o teu primeiro treino para desbloquear conquistas.', time: 'agora', read: false, kind: 'lembrete' },
  ]),
}

export const seed = <K extends Key>(key: K, demo: boolean): Store[K] => seeds[key](demo)
