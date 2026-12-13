import { IMG } from './utils'

export type FitnessAssessment = {
  age: number
  sex: '' | 'Feminino' | 'Masculino' | 'Outro'
  weight: number
  height: number
  goal: string
  experience: 'Iniciante' | 'Intermédio' | 'Avançado'
  frequency: 'Nenhuma' | '1 vez por semana' | '2–3 vezes por semana' | '4 ou mais vezes por semana'
  place: 'Ginásio' | 'Casa' | 'Ar livre'
  limitations: string
}

export type BmiResult = { value: number; category: string; explanation: string } | null

export type SuggestedExercise = {
  name: string
  image: string
  description: string
  muscle: string
  startingDose: string
  difficulty: string
  benefit: string
  instructions: string[]
}

export function hasPhysicalLimitations(value: string) {
  const normalised = value.trim().toLocaleLowerCase('pt-PT').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  return !/^(?:nenhum(?:a)?(?: limitacao(?:es)?(?: conhecida(?:s)?)?)?|nao|n\/a|sem limitacao(?:es)?)$/.test(normalised)
}

export function calculateBmi(weight: number, heightCm: number, age: number): BmiResult {
  if (!Number.isFinite(weight) || !Number.isFinite(heightCm) || weight <= 0 || heightCm <= 0) return null
  const value = weight / ((heightCm / 100) ** 2)
  if (!Number.isFinite(value)) return null
  if (age < 18) {
    return {
      value,
      category: 'Classificação adulta não aplicável',
      explanation: 'Em menores de 18 anos, a interpretação do IMC requer curvas de crescimento específicas para a idade e o sexo. Por isso, não apresentamos uma classificação adulta.',
    }
  }
  if (value < 18.5) return { value, category: 'Abaixo do peso', explanation: 'Este valor está abaixo do intervalo de referência para adultos. O IMC é apenas um indicador e deve ser interpretado no contexto individual.' }
  if (value < 25) return { value, category: 'Peso considerado saudável', explanation: 'Este valor encontra-se no intervalo de referência habitual para adultos. O IMC não mede directamente a composição corporal.' }
  if (value < 30) return { value, category: 'Excesso de peso', explanation: 'Este valor está acima do intervalo de referência para adultos. O IMC é um indicador de rastreio, não um diagnóstico.' }
  if (value < 35) return { value, category: 'Obesidade classe I', explanation: 'Este valor enquadra-se na classe I da referência de IMC para adultos. O IMC não é um diagnóstico e não reflecte, por si só, a saúde individual.' }
  if (value < 40) return { value, category: 'Obesidade classe II', explanation: 'Este valor enquadra-se na classe II da referência de IMC para adultos. Para contexto individual, considera também outros indicadores de saúde.' }
  return { value, category: 'Obesidade classe III', explanation: 'Este valor enquadra-se na classe III da referência de IMC para adultos. O IMC não diagnostica doenças; conversa com um profissional de saúde para uma avaliação individual.' }
}

export function buildExerciseRecommendations(profile: FitnessAssessment): SuggestedExercise[] {
  const restricted = hasPhysicalLimitations(profile.limitations)
  const beginner = profile.experience === 'Iniciante' || profile.frequency === 'Nenhuma' || profile.frequency === '1 vez por semana'
  const bmi = calculateBmi(profile.weight, profile.height, profile.age)
  const dose = beginner ? '10–15 minutos' : '20–25 minutos'
  const walkName = profile.place === 'Ginásio' ? 'Caminhada na passadeira' : profile.place === 'Ar livre' ? 'Caminhada ao ar livre' : 'Caminhada a ritmo confortável'
  const exercises: SuggestedExercise[] = [
    {
      name: walkName,
      image: IMG.run,
      description: 'Mantém um ritmo em que ainda consigas conversar. Reduz o ritmo ou pára se sentires dor, tonturas ou falta de ar fora do habitual.',
      muscle: 'Pernas e sistema cardiovascular',
      startingDose: dose,
      difficulty: 'Baixa',
      benefit: 'Ajuda a criar consistência e a desenvolver a resistência de forma gradual.',
      instructions: ['Começa com 3 minutos a ritmo lento.', 'Caminha num ritmo confortável e regular.', 'Termina com 2 minutos mais lentos.'],
    },
    {
      name: 'Mobilidade suave',
      image: IMG.gymWoman,
      description: 'Movimentos controlados e sem forçar a amplitude. Escolhe uma posição estável e confortável.',
      muscle: 'Mobilidade geral',
      startingDose: '5–8 minutos',
      difficulty: 'Baixa',
      benefit: 'Prepara o corpo para o movimento e ajuda a desenvolver controlo corporal.',
      instructions: ['Faz círculos lentos com os ombros.', 'Realiza movimentos suaves de tornozelos e ancas.', 'Mantém cada movimento confortável, sem insistir em dor.'],
    },
  ]

  if (!restricted) {
    exercises.push(
      {
        name: 'Sentar e levantar da cadeira',
        image: IMG.gym3,
        description: 'Usa uma cadeira estável. No ginásio, podes substituir por uma máquina de sentar e levantar com carga leve.',
        muscle: 'Pernas e glúteos',
        startingDose: beginner ? '2 séries de 6 repetições' : '2 séries de 8–10 repetições',
        difficulty: beginner ? 'Baixa' : 'Baixa a moderada',
        benefit: profile.goal === 'Ganhar massa muscular' ? 'Desenvolve força funcional nas pernas, com progressão gradual.' : 'Pratica um movimento funcional e fortalece as pernas.',
        instructions: ['Coloca os pés à largura das ancas.', 'Inclina ligeiramente o tronco e levanta-te sem impulso.', 'Senta-te devagar; descansa entre séries.'],
      },
      {
        name: 'Flexão inclinada',
        image: IMG.workout,
        description: profile.place === 'Ginásio' ? 'Usa uma barra fixa bem apoiada ou uma máquina apropriada.' : 'Apoia as mãos numa parede ou superfície firme e elevada.',
        muscle: 'Peito, ombros e braços',
        startingDose: '2 séries de 5–8 repetições',
        difficulty: 'Baixa',
        benefit: 'Trabalha a força da parte superior do corpo numa variação ajustável.',
        instructions: ['Mantém o corpo alinhado e as mãos apoiadas.', 'Aproxima o peito do apoio com controlo.', 'Empurra para regressar à posição inicial, sem prender a respiração.'],
      },
      {
        name: 'Prancha inclinada',
        image: IMG.train,
        description: 'Apoia os antebraços numa superfície firme e elevada. Interrompe se sentires desconforto.',
        muscle: 'Core e ombros',
        startingDose: '2 vezes de 10–20 segundos',
        difficulty: 'Baixa',
        benefit: 'Ajuda a praticar estabilidade do tronco sem exigir uma prancha no chão.',
        instructions: ['Apoia os antebraços num banco ou parede.', 'Mantém o corpo alinhado e respira normalmente.', 'Termina a posição antes de perder o alinhamento.'],
      },
    )
  }

  if (!restricted && !beginner && profile.place === 'Ar livre' && (profile.goal === 'Aumentar a resistência' || profile.experience === 'Avançado')) {
    const regularActivity = profile.frequency === '2–3 vezes por semana' || profile.frequency === '4 ou mais vezes por semana'
    if (profile.age >= 18 && regularActivity && bmi && bmi.value < 35) {
      exercises.push({
        name: 'Corrida ligeira por intervalos',
        image: IMG.run,
        description: 'Alterna períodos curtos de corrida ligeira com caminhada. Mantém um ritmo em que consegues falar e não forces a passada.',
        muscle: 'Pernas e sistema cardiovascular',
        startingDose: '4 ciclos de 1 minuto a correr + 2 minutos a caminhar',
        difficulty: 'Moderada',
        benefit: 'Introduz corrida de forma gradual para apoiar o objectivo de resistência.',
        instructions: ['Aquece a caminhar confortavelmente durante 5 minutos.', 'Alterna 1 minuto de corrida ligeira com 2 minutos a caminhar.', 'Termina a caminhar devagar; pára se sentires dor ou mal-estar.'],
      })
    } else {
      exercises.push({
        name: 'Intervalos de caminhada rápida',
        image: IMG.run,
        description: 'Alterna caminhada confortável com períodos breves a ritmo mais rápido, sem chegar à exaustão.',
        muscle: 'Pernas e sistema cardiovascular',
        startingDose: '4 ciclos de 1 minuto rápido + 2 minutos confortáveis',
        difficulty: 'Baixa a moderada',
        benefit: 'Introduz variedade e estimula gradualmente a resistência.',
        instructions: ['Aquece a caminhar confortavelmente durante 5 minutos.', 'Alterna 1 minuto mais rápido com 2 minutos confortáveis.', 'Abranda no final e termina se surgir dor ou mal-estar.'],
      })
    }
  }

  return exercises
}

export function buildWeeklyPlan(profile: FitnessAssessment, exercises: SuggestedExercise[]) {
  const restricted = hasPhysicalLimitations(profile.limitations)
  const beginner = profile.experience === 'Iniciante' || profile.frequency === 'Nenhuma' || profile.frequency === '1 vez por semana'
  const sessions = restricted || beginner ? 2 : 3
  const days = sessions === 2 ? ['Terça-feira', 'Sexta-feira'] : ['Segunda-feira', 'Quarta-feira', 'Sexta-feira']
  const activityDuration = beginner ? 30 : 40
  const recoveryDays = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'].filter((day) => !days.includes(day))
  const trainingSessions = days.map((day, index) => {
    const suggested = restricted
      ? exercises.slice(0, 2)
      : [exercises[0], ...(index === 0 ? exercises.slice(1, 3) : index === 1 ? exercises.slice(2, 4) : exercises.slice(-2))]
    return { day, duration: activityDuration, exercises: suggested.map((exercise) => exercise.name) }
  })
  return {
    sessions: trainingSessions,
    recoveryDays,
    weeklyGoal: `${sessions} sessões tranquilas, cerca de ${sessions * activityDuration} minutos de actividade e uma progressão confortável.`,
  }
}

export function bmiIndicatorPosition(value: number) {
  return Math.max(0, Math.min(100, ((value - 14) / 26) * 100))
}
