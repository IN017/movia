import { Plan, Exercise, Food, Tip, Challenge, Achievement } from '../models/index.js'
const ACHIEVEMENTS = [
  { key: 'a1', title: 'Primeiro treino', description: 'Regista o teu primeiro treino', goal: 1 },
  { key: 'a2', title: 'Semana perfeita', description: '4 treinos numa semana', goal: 4 },
  { key: 'a3', title: 'Maratona de hábitos', description: '30 dias com 60% da rotina cumprida', goal: 30 },
  { key: 'a4', title: 'Transformação de 5 kg', description: 'Varia 5 kg de peso rumo ao objectivo', goal: 5 },
  { key: 'a5', title: 'Hidratação total', description: '7 dias seguidos com 8 copos', goal: 7 },
  { key: 'a6', title: '100 treinos', description: 'Completa 100 treinos na MOVIA', goal: 100 },
]

const PLANS = [
  { key: 'push', name: 'Push — Peito, Ombros e Tríceps', focus: 'Hipertrofia', level: 'Intermédio', duration: 60, kcal: 420, image: '', exercises: [
    { ref: 'e1', name: 'Supino reto com barra', muscle: 'Peito', sets: 4, reps: '8–10', rest: 90, image: '', tip: 'Escápulas juntas e pés firmes no chão.', position: 0 },
    { ref: 'e2', name: 'Press militar sentado', muscle: 'Ombros', sets: 4, reps: '8–10', rest: 90, image: '', tip: 'Mantém o core activo.', position: 1 },
    { ref: 'e3', name: 'Elevações laterais', muscle: 'Ombros', sets: 3, reps: '12–15', rest: 60, image: '', tip: 'Cotovelos ligeiramente flectidos.', position: 2 },
    { ref: 'e4', name: 'Extensão de tríceps na polia', muscle: 'Braços', sets: 3, reps: '12–15', rest: 60, image: '', tip: 'Cotovelos junto ao tronco.', position: 3 },
  ] },
  { key: 'pull', name: 'Pull — Costas e Bíceps', focus: 'Força e volume', level: 'Intermédio', duration: 55, kcal: 390, image: '', exercises: [
    { ref: 'e6', name: 'Remada curvada com barra', muscle: 'Costas', sets: 4, reps: '8–10', rest: 90, image: '', tip: 'Costas neutras e tronco estável.', position: 0 },
    { ref: 'e7', name: 'Puxada na polia alta', muscle: 'Costas', sets: 4, reps: '10–12', rest: 75, image: '', tip: 'Puxa os cotovelos para baixo.', position: 1 },
    { ref: 'e8', name: 'Remada unilateral', muscle: 'Costas', sets: 3, reps: '10–12', rest: 60, image: '', tip: 'Evita rodar o tronco.', position: 2 },
    { ref: 'e9', name: 'Rosca directa', muscle: 'Braços', sets: 3, reps: '10–12', rest: 60, image: '', tip: 'Sem balançar o corpo.', position: 3 },
  ] },
  { key: 'legs', name: 'Pernas e Glúteos', focus: 'Força inferior', level: 'Intermédio', duration: 70, kcal: 520, image: '', exercises: [
    { ref: 'e11', name: 'Agachamento livre', muscle: 'Pernas', sets: 5, reps: '5–8', rest: 120, image: '', tip: 'Joelhos alinhados com os pés.', position: 0 },
    { ref: 'e12', name: 'Leg press 45°', muscle: 'Pernas', sets: 4, reps: '10–12', rest: 90, image: '', tip: 'Não bloqueies totalmente os joelhos.', position: 1 },
    { ref: 'e13', name: 'Peso morto romeno', muscle: 'Pernas', sets: 4, reps: '8–10', rest: 90, image: '', tip: 'Anca para trás.', position: 2 },
    { ref: 'e14', name: 'Prancha abdominal', muscle: 'Core', sets: 3, reps: '45 s', rest: 45, image: '', tip: 'Mantém o corpo em linha.', position: 3 },
  ] },
  { key: 'hiit', name: 'HIIT Cardio Explosivo', focus: 'Condição física', level: 'Todos os níveis', duration: 30, kcal: 360, image: '', exercises: [
    { ref: 'e16', name: 'Burpees', muscle: 'Cardio', sets: 4, reps: '40 s', rest: 20, image: '', tip: 'Mantém um ritmo constante.', position: 0 },
    { ref: 'e17', name: 'Mountain climbers', muscle: 'Core', sets: 4, reps: '40 s', rest: 20, image: '', tip: 'Ancas baixas.', position: 1 },
    { ref: 'e18', name: 'Saltos ao cone', muscle: 'Cardio', sets: 4, reps: '30 s', rest: 30, image: '', tip: 'Aterra de forma suave.', position: 2 },
    { ref: 'e19', name: 'Corrida em esforço', muscle: 'Cardio', sets: 6, reps: '1 min', rest: 60, image: '', tip: 'Alterna esforço e recuperação.', position: 3 },
  ] },
  { key: 'home', name: 'Full Body em Casa', focus: 'Sem equipamento', level: 'Iniciante', duration: 35, kcal: 270, image: '', exercises: [
    { ref: 'e20', name: 'Flexões', muscle: 'Peito', sets: 3, reps: '10–15', rest: 60, image: '', tip: 'Mantém o corpo em linha.', position: 0 },
    { ref: 'e21', name: 'Agachamento livre', muscle: 'Pernas', sets: 4, reps: '15', rest: 45, image: '', tip: 'Peso nos calcanhares.', position: 1 },
    { ref: 'e22', name: 'Avanços alternados', muscle: 'Pernas', sets: 3, reps: '12 / lado', rest: 45, image: '', tip: 'Tronco erguido.', position: 2 },
    { ref: 'e23', name: 'Prancha lateral', muscle: 'Core', sets: 3, reps: '30 s / lado', rest: 30, image: '', tip: 'Ancas elevadas.', position: 3 },
  ] },
]

const FOODS = [
  { ref: 'f1', name: 'Ovos mexidos', unit: '2 ovos', kcal: 180, p: 12, c: 2, f: 14 },
  { ref: 'f2', name: 'Aveia com leite', unit: '1 taça', kcal: 280, p: 11, c: 44, f: 6 },
  { ref: 'f3', name: 'Pão integral', unit: '2 fatias', kcal: 160, p: 7, c: 28, f: 2 },
  { ref: 'f4', name: 'Banana', unit: '1 un.', kcal: 105, p: 1, c: 27, f: 0 },
  { ref: 'f5', name: 'Peito de frango grelhado', unit: '150 g', kcal: 248, p: 46, c: 0, f: 5 },
  { ref: 'f6', name: 'Arroz branco cozido', unit: '150 g', kcal: 195, p: 4, c: 43, f: 0 },
  { ref: 'f7', name: 'Feijão preto', unit: '100 g', kcal: 132, p: 9, c: 24, f: 1 },
  { ref: 'f8', name: 'Batata-doce cozida', unit: '150 g', kcal: 135, p: 2, c: 31, f: 0 },
  { ref: 'f9', name: 'Peixe grelhado (carapau)', unit: '150 g', kcal: 230, p: 32, c: 0, f: 11 },
  { ref: 'f10', name: 'Funge de mandioca', unit: '150 g', kcal: 210, p: 1, c: 50, f: 0 },
  { ref: 'f11', name: 'Salada mista', unit: '1 prato', kcal: 70, p: 3, c: 10, f: 2 },
  { ref: 'f12', name: 'Iogurte grego natural', unit: '170 g', kcal: 100, p: 17, c: 6, f: 1 },
  { ref: 'f13', name: 'Amendoim', unit: '30 g', kcal: 170, p: 7, c: 5, f: 14 },
  { ref: 'f14', name: 'Shake de proteína', unit: '1 dose', kcal: 130, p: 25, c: 3, f: 2 },
  { ref: 'f15', name: 'Abacate', unit: '½ un.', kcal: 160, p: 2, c: 9, f: 15 },
  { ref: 'f16', name: 'Moamba de galinha (porção leve)', unit: '250 g', kcal: 340, p: 28, c: 12, f: 20 },
]

const TIPS = [
  'Dormir 7–9 horas melhora a recuperação muscular e regula o apetite.',
  'Distribui a proteína ao longo do dia para optimizar a recuperação.',
  'Bebe água regularmente ao longo do dia.',
  'Aquece 5–10 minutos antes de treinar.',
  'Progressão consistente vence intensidade pontual.',
]

const CHALLENGES = [
  { key: 'ch1', title: '30 dias a mover', description: 'Pelo menos 30 minutos de actividade por dia durante 30 dias.', days: 30, image: '' },
  { key: 'ch2', title: 'Desafio 2 L de água', description: 'Bate a meta de hidratação 14 dias seguidos.', days: 14, image: '' },
  { key: 'ch3', title: 'Semana sem açúcar', description: 'Elimina açúcares adicionados durante 7 dias.', days: 7, image: '' },
  { key: 'ch4', title: '10 000 passos', description: 'Atinge 10 000 passos todos os dias durante 21 dias.', days: 21, image: '' },
]

/** Cria o catálogo (partilhado por todos os utilizadores) se ainda estiver vazio. */
export async function ensureCatalog() {
  if ((await Plan.count()) === 0) {
    for (const p of PLANS) {
      const plan = await Plan.create({ key: p.key, name: p.name, focus: p.focus, level: p.level, duration: p.duration, kcal: p.kcal, image: p.image })
      await Exercise.bulkCreate(p.exercises.map((e, position) => ({ ...e, id: undefined, PlanId: plan.id, position })))
    }
  }
  if ((await Food.count()) === 0) await Food.bulkCreate(FOODS.map((f) => ({ ...f, id: undefined })))
  if ((await Tip.count()) === 0) await Tip.bulkCreate(TIPS.map((text) => ({ text })))
  if ((await Challenge.count()) === 0) await Challenge.bulkCreate(CHALLENGES)
  if ((await Achievement.count()) === 0) await Achievement.bulkCreate(ACHIEVEMENTS)
}
