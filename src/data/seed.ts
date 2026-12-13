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
export type AssessmentRecord = { consent: true; data: import('../lib/fitnessAssessment').FitnessAssessment; consentGivenAt?: string } | null
export type Notif = { id: string; title: string; text: string; time: string; read: boolean; kind: 'treino' | 'comunidade' | 'conquista' | 'lembrete' }

export type Store = {
  plans: Plan[]; schedule: Record<string, string | null>; history: WorkoutLog[]; activity: DayActivity[]
  foods: Food[]; nutrition: NutritionDay; nutritionHistory: NutritionHist[]; water: Water
  weight: Weight[]; measures: Measure[]; achievements: Achievement[]
  routine: Routine; sleep: Sleep[]; recovery: string[]
  posts: Post[]; challenges: Challenge[]; profile: Profile; assessment: AssessmentRecord; notifications: Notif[]; tips: string[]
}
export type Key = keyof Store
