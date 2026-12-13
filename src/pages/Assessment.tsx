import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ArrowLeft, ArrowRight, Check, Clock3, Dumbbell, HeartPulse, MapPin, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react'
import { Badge, Button, Card, Img, Input, ProgressBar, Select, Textarea } from '../components/ui'
import { Logo } from '../components/Logo'
import { bmiIndicatorPosition, buildExerciseRecommendations, buildWeeklyPlan, calculateBmi, hasPhysicalLimitations, type FitnessAssessment, type SuggestedExercise } from '../lib/fitnessAssessment'
import { setPendingAssessment } from '../lib/assessmentTransfer'
import { cn } from '../lib/utils'

type FormData = Omit<FitnessAssessment, 'age' | 'weight' | 'height' | 'experience' | 'frequency' | 'place'> & {
  age: string
  weight: string
  height: string
  experience: '' | FitnessAssessment['experience']
  frequency: '' | FitnessAssessment['frequency']
  place: '' | FitnessAssessment['place']
}

const STEPS = ['O teu corpo', 'O teu objectivo', 'O teu ritmo', 'O teu espaço']
const GOALS = ['Ganhar massa muscular', 'Perder peso', 'Melhorar a condição física', 'Manter a saúde', 'Aumentar a resistência']
const EXPERIENCES: FitnessAssessment['experience'][] = ['Iniciante', 'Intermédio', 'Avançado']
const FREQUENCIES: FitnessAssessment['frequency'][] = ['Nenhuma', '1 vez por semana', '2–3 vezes por semana', '4 ou mais vezes por semana']
const PLACES: FitnessAssessment['place'][] = ['Ginásio', 'Casa', 'Ar livre']

const initialForm: FormData = {
  age: '',
  sex: '',
  weight: '',
  height: '',
  goal: '',
  experience: '',
  frequency: '',
  place: '',
  limitations: '',
}

function ChoiceCard({ label, description, selected, onClick, icon }: { label: string; description: string; selected: boolean; onClick: () => void; icon: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick}
      className={cn('flex min-h-24 items-center gap-4 rounded-2xl border p-4 text-left transition-all', selected ? 'border-lime bg-lime/10 shadow-glow' : 'border-line bg-surface hover:border-lime/50')}>
      <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', selected ? 'bg-lime text-ink' : 'bg-surface2 text-lime')}>{icon}</span>
      <span className="flex-1"><span className="block font-bold">{label}</span><span className="mt-1 block text-sm text-mute">{description}</span></span>
      {selected && <Check className="h-5 w-5 shrink-0 text-lime" />}
    </button>
  )
}

function BmiGauge({ result, age }: { result: NonNullable<ReturnType<typeof calculateBmi>>; age: number }) {
  const marker = bmiIndicatorPosition(result.value)
  return (
    <Card className="p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="label">Índice de massa corporal</p>
          <p className="mt-2 text-5xl font-extrabold tracking-tight">{result.value.toFixed(1)} <span className="text-lg font-semibold text-mute">kg/m²</span></p>
        </div>
        <Badge tone={age < 18 ? 'blue' : result.value < 18.5 || result.value >= 30 ? 'amber' : 'lime'} className="mt-1">{result.category}</Badge>
      </div>
      {age < 18 ? (
        <div className="mt-6 rounded-xl border border-sky-400/20 bg-sky-400/5 p-4 text-sm leading-relaxed text-neutral-300">
          <p className="mb-1 font-bold text-sky-200">A classificação adulta não se aplica</p>
          {result.explanation}
        </div>
      ) : (
        <>
          <div className="relative mt-8 pt-5">
            <span className="absolute top-0 -translate-x-1/2 text-xs font-bold text-white" style={{ left: `${marker}%` }} aria-hidden>{result.value.toFixed(1)}</span>
            <div className="relative flex h-3 overflow-hidden rounded-full" aria-label={`Indicador do IMC: ${result.category}`}>
              <span className="w-[17.3%] bg-sky-400" /><span className="w-[25%] bg-lime" /><span className="w-[19.2%] bg-amber-300" /><span className="flex-1 bg-orange-400" />
              <span className="absolute top-1/2 h-5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-ink" style={{ left: `${marker}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-mute sm:text-xs"><span>18,5</span><span>25</span><span>30</span><span>40+</span></div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-mute">{result.explanation}</p>
        </>
      )}
      <p className="mt-4 border-t border-line pt-4 text-xs leading-relaxed text-neutral-500">O IMC é um indicador de rastreio, não um diagnóstico. Não mede directamente a composição corporal nem determina, por si só, a intensidade do teu treino.</p>
    </Card>
  )
}

function ExerciseCard({ exercise }: { exercise: SuggestedExercise }) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="relative h-44 overflow-hidden">
        <Img src={exercise.image} alt={`Imagem ilustrativa: ${exercise.name}`} className="h-full w-full" />
        <Badge className="absolute left-4 top-4">{exercise.difficulty}</Badge>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-extrabold">{exercise.name}</h3>
        <p className="mt-2 text-sm leading-relaxed text-mute">{exercise.description}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-ink p-3"><span className="block text-neutral-500">Grupo muscular</span><span className="mt-1 block font-semibold">{exercise.muscle}</span></div>
          <div className="rounded-xl bg-ink p-3"><span className="block text-neutral-500">Começa com</span><span className="mt-1 block font-semibold">{exercise.startingDose}</span></div>
        </div>
        <p className="mt-4 text-sm"><span className="font-bold text-lime">Benefício: </span><span className="text-mute">{exercise.benefit}</span></p>
        <details className="group mt-4 border-t border-line pt-3">
          <summary className="cursor-pointer list-none text-sm font-bold text-lime marker:hidden">Ver instruções <span className="float-right transition-transform group-open:rotate-180">⌄</span></summary>
          <ol className="mt-3 list-inside list-decimal space-y-2 text-sm leading-relaxed text-mute">{exercise.instructions.map((instruction) => <li key={instruction}>{instruction}</li>)}</ol>
        </details>
      </div>
    </Card>
  )
}

function Results({ profile, onEdit }: { profile: FitnessAssessment; onEdit: () => void }) {
  const bmi = calculateBmi(profile.weight, profile.height, profile.age)
  const exercises = buildExerciseRecommendations(profile)
  const plan = buildWeeklyPlan(profile, exercises)
  if (!bmi) return <p role="alert" className="text-red-300">Não foi possível calcular o resultado. Confirma o peso e a altura informados.</p>

  return (
    <div className="animate-fadeUp space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="label text-lime">A tua avaliação inicial</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Um primeiro passo, ao teu ritmo.</h1><p className="mt-2 text-mute">Aqui está o teu ponto de partida — sem julgamentos, só informação útil.</p></div>
        <Button type="button" variant="outline" onClick={onEdit}><RotateCcw className="h-4 w-4" />Editar respostas</Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.05fr_.95fr]">
        <BmiGauge result={bmi} age={profile.age} />
        <Card className="p-5 sm:p-7">
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime/15 text-lime"><Activity /></span><div><p className="label">Resumo do perfil</p><h2 className="font-extrabold">O teu ponto de partida</h2></div></div>
          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
            {[['Idade', `${profile.age} anos`], ['Sexo', profile.sex || 'Não indicado'], ['Peso', `${profile.weight} kg`], ['Altura', `${profile.height} cm`], ['Experiência', profile.experience], ['Actividade actual', profile.frequency], ['Local', profile.place], ['Objectivo', profile.goal]].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-ink p-3"><dt className="text-xs text-neutral-500">{label}</dt><dd className="mt-1 font-semibold">{value}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-mute"><span className="font-bold text-white">Limitações ou condições:</span> {profile.limitations}</p>
        </Card>
      </div>

      <section>
        <div className="mb-5 flex items-end justify-between gap-3"><div><p className="label text-lime">Sugestões iniciais</p><h2 className="mt-1 text-2xl font-extrabold">Movimento que combina contigo</h2></div><Badge tone="gray"><Sparkles className="h-3.5 w-3.5" />Progressão gradual</Badge></div>
        {hasPhysicalLimitations(profile.limitations) && (
          <div className="mb-5 flex gap-3 rounded-2xl border border-amber-300/20 bg-amber-300/5 p-4 text-sm leading-relaxed text-amber-100/90">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <p>Como indicaste uma limitação, as sugestões ficam por agora em movimentos suaves e de baixo impacto. Não é possível avaliar aqui o que é seguro para a tua condição; confirma com um profissional de saúde antes de iniciar exercícios de força. Pára se sentires dor ou mal-estar.</p>
          </div>
        )}
        {profile.age < 18 && <p className="mb-5 rounded-xl border border-sky-400/20 bg-sky-400/5 p-4 text-sm leading-relaxed text-sky-100/90">As sugestões são leves e gerais. Para um plano de exercício adequado à tua idade, conversa com um profissional de saúde e um adulto responsável.</p>}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{exercises.map((exercise) => <ExerciseCard key={exercise.name} exercise={exercise} />)}</div>
      </section>

      <section>
        <div className="mb-5"><p className="label text-lime">Plano inicial</p><h2 className="mt-1 text-2xl font-extrabold">Uma semana com espaço para recuperar</h2><p className="mt-2 text-sm text-mute">Cada sessão inclui movimentos sugeridos acima; ajusta a duração ao que for confortável.</p></div>
        <div className="grid gap-4 md:grid-cols-2">
          {plan.sessions.map((session) => (
            <Card key={session.day} className="p-5">
              <div className="flex items-center justify-between gap-3"><h3 className="font-extrabold">{session.day}</h3><Badge><Clock3 className="h-3.5 w-3.5" />~{session.duration} min</Badge></div>
              <ul className="mt-4 space-y-2 text-sm text-mute">{session.exercises.map((name) => <li key={name} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-lime" />{name}</li>)}</ul>
            </Card>
          ))}
          <Card className="border-lime/20 bg-lime/5 p-5 md:col-span-2">
            <h3 className="flex items-center gap-2 font-extrabold"><HeartPulse className="h-5 w-5 text-lime" />Recuperação e objectivo semanal</h3>
            <p className="mt-2 text-sm text-mute"><b className="text-white">Dias de recuperação:</b> {plan.recoveryDays.join(', ')}.</p>
            <p className="mt-2 text-sm text-mute"><b className="text-white">Objectivo:</b> {plan.weeklyGoal}</p>
          </Card>
        </div>
      </section>

      <Card className="border-lime/20 bg-gradient-to-br from-lime/10 to-surface p-6 text-center sm:p-9">
        <p className="label text-lime">Continua a tua jornada</p>
        <h2 className="mx-auto mt-3 max-w-2xl text-2xl font-extrabold sm:text-3xl">A tua transformação começa com um primeiro passo.</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-mute">Cria a tua conta e acompanha a tua evolução com a MOVIA. Só guardamos esta avaliação na tua conta se deres consentimento durante o registo.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button to="/registo" size="lg" onNavigate={() => setPendingAssessment(profile)}>Criar a minha conta MOVIA <ArrowRight className="h-5 w-5" /></Button>
          <Button to="/entrar" variant="outline" size="lg">Entrar na minha conta</Button>
        </div>
      </Card>
    </div>
  )
}

export default function Assessment() {
  const [form, setForm] = useState<FormData>(initialForm)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [result, setResult] = useState<FitnessAssessment | null>(null)

  const validateStep = (current: number) => {
    const next: Record<string, string> = {}
    if (current === 0) {
      const age = Number(form.age)
      const weight = Number(form.weight)
      const height = Number(form.height)
      if (!form.age || !Number.isInteger(age) || age < 1 || age > 100) next.age = 'Indica uma idade entre 1 e 100 anos.'
      if (!form.weight || !Number.isFinite(weight) || weight < 20 || weight > 400) next.weight = 'Indica um peso entre 20 e 400 kg.'
      if (!form.height || !Number.isFinite(height) || height < 100 || height > 250) next.height = 'Indica uma altura entre 100 e 250 cm.'
    }
    if (current === 1 && !form.goal) next.goal = 'Escolhe o teu objectivo principal.'
    if (current === 2 && (!form.experience || !form.frequency)) next.activity = 'Indica a tua experiência e frequência actual.'
    if (current === 3) {
      if (!form.place) next.place = 'Escolhe onde pretendes treinar.'
      if (!form.limitations.trim()) next.limitations = "Indica as tuas limitações ou escreve 'Nenhuma'."
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!validateStep(step)) return
    if (step < STEPS.length - 1) {
      setStep((current) => current + 1)
      return
    }
    setResult({
      age: Number(form.age),
      sex: form.sex,
      weight: Number(form.weight),
      height: Number(form.height),
      goal: form.goal,
      experience: form.experience as FitnessAssessment['experience'],
      frequency: form.frequency as FitnessAssessment['frequency'],
      place: form.place as FitnessAssessment['place'],
      limitations: form.limitations.trim(),
    })
  }

  const edit = () => {
    if (!result) return
    setForm({ ...result, age: String(result.age), weight: String(result.weight), height: String(result.height) })
    setResult(null)
    setStep(0)
    setErrors({})
  }

  const setField = <K extends keyof FormData>(key: K, value: FormData[K]) => setForm((current) => ({ ...current, [key]: value }))

  return (
    <div className="min-h-screen bg-ink">
      <header className="border-b border-white/5">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <Link to="/" className="text-sm font-semibold text-mute transition-colors hover:text-white">Voltar ao início</Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-9 sm:px-8 sm:pt-14">
        {result ? <Results profile={result} onEdit={edit} /> : (
          <div className="mx-auto max-w-3xl">
            <div className="mb-8 text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-lime"><Activity className="h-4 w-4" />Avaliação gratuita · sem conta</span>
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">Avalia a tua condição física</h1>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-mute sm:text-lg">Conhece melhor o teu corpo e descobre por onde começar a tua transformação.</p>
            </div>

            <Card className="p-5 sm:p-8">
              <div className="mb-7">
                <div className="mb-3 flex items-center justify-between text-sm"><span className="font-bold text-lime">Passo {step + 1} de {STEPS.length}</span><span className="text-mute">{STEPS[step]}</span></div>
                <ProgressBar value={step + 1} max={STEPS.length} label="Progresso da avaliação" />
              </div>

              <form onSubmit={submit} noValidate>
                {step === 0 && <div className="animate-fadeUp">
                  <h2 className="text-2xl font-extrabold">Vamos começar pelo básico</h2><p className="mt-2 text-sm text-mute">Estes dados ajudam a contextualizar a avaliação. O sexo é opcional.</p>
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <Input label="Idade" type="number" inputMode="numeric" min={1} max={100} value={form.age} error={errors.age} onChange={(event) => setField('age', event.target.value)} placeholder="Ex.: 28" right={<span className="pr-2 text-xs text-mute">anos</span>} />
                    <Select label="Sexo" optional value={form.sex} onChange={(event) => setField('sex', event.target.value as FormData['sex'])}>
                      <option value="">Prefiro não indicar</option><option>Feminino</option><option>Masculino</option><option>Outro</option>
                    </Select>
                    <Input label="Peso actual" type="number" inputMode="decimal" min={20} max={400} step="0.1" value={form.weight} error={errors.weight} onChange={(event) => setField('weight', event.target.value)} placeholder="Ex.: 72,5" right={<span className="pr-2 text-xs text-mute">kg</span>} />
                    <Input label="Altura" type="number" inputMode="decimal" min={100} max={250} step="0.1" value={form.height} error={errors.height} onChange={(event) => setField('height', event.target.value)} placeholder="Ex.: 168" right={<span className="pr-2 text-xs text-mute">cm</span>} />
                  </div>
                </div>}

                {step === 1 && <div className="animate-fadeUp">
                  <h2 className="text-2xl font-extrabold">O que gostarias de alcançar?</h2><p className="mt-2 text-sm text-mute">Escolhe o objectivo que é mais importante para ti agora.</p>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {GOALS.map((goal, index) => <ChoiceCard key={goal} label={goal} description={['Força e desenvolvimento muscular', 'Criar hábitos activos e consistentes', 'Mais energia e mobilidade', 'Equilíbrio e bem-estar', 'Cardio e resistência'][index]} selected={form.goal === goal} onClick={() => setField('goal', goal)} icon={index === 0 ? <Dumbbell /> : index === 4 ? <Activity /> : <Sparkles />} />)}
                  </div>
                  {errors.goal && <p role="alert" className="mt-3 text-sm text-red-400">{errors.goal}</p>}
                </div>}

                {step === 2 && <div className="animate-fadeUp">
                  <h2 className="text-2xl font-extrabold">Qual é o teu ritmo actual?</h2><p className="mt-2 text-sm text-mute">A experiência e a frequência ajudam a ajustar o ponto de partida — não há respostas certas ou erradas.</p>
                  <div className="mt-6 space-y-6">
                    <fieldset><legend className="mb-3 text-sm font-bold">Experiência com exercício</legend><div className="grid gap-3 sm:grid-cols-3">{EXPERIENCES.map((experience) => <ChoiceCard key={experience} label={experience} description={['Estou a começar ou a retomar', 'Tenho alguma regularidade', 'Treino há vários anos'][EXPERIENCES.indexOf(experience)]} selected={form.experience === experience} onClick={() => setField('experience', experience)} icon={<Dumbbell />} />)}</div></fieldset>
                    <fieldset><legend className="mb-3 text-sm font-bold">Frequência actual de actividade</legend><div className="grid gap-3 sm:grid-cols-2">{FREQUENCIES.map((frequency) => <ChoiceCard key={frequency} label={frequency} description={frequency === 'Nenhuma' ? 'Neste momento, não treino' : 'Em média, por semana'} selected={form.frequency === frequency} onClick={() => setField('frequency', frequency)} icon={<Clock3 />} />)}</div></fieldset>
                  </div>
                  {errors.activity && <p role="alert" className="mt-3 text-sm text-red-400">{errors.activity}</p>}
                </div>}

                {step === 3 && <div className="animate-fadeUp">
                  <h2 className="text-2xl font-extrabold">Onde e com que cuidados?</h2><p className="mt-2 text-sm text-mute">Vamos ter em conta o espaço disponível e qualquer condição que queiras partilhar.</p>
                  <fieldset className="mt-6"><legend className="mb-3 text-sm font-bold">Local onde pretendes treinar</legend><div className="grid gap-3 sm:grid-cols-3">{PLACES.map((place) => <ChoiceCard key={place} label={place} description={place === 'Ginásio' ? 'Equipamento e máquinas' : place === 'Casa' ? 'Em casa, com ou sem equipamento' : 'Parques e espaços abertos'} selected={form.place === place} onClick={() => setField('place', place)} icon={<MapPin />} />)}</div></fieldset>
                  {errors.place && <p role="alert" className="mt-3 text-sm text-red-400">{errors.place}</p>}
                  <Textarea className="mt-6" label="Limitações físicas ou condições relevantes" value={form.limitations} error={errors.limitations} onChange={(event) => setField('limitations', event.target.value)} maxLength={600} rows={4} placeholder="Descreve o que devemos ter em conta ou escreve 'Nenhuma'." hint="Partilha apenas o que consideras relevante. Este campo é obrigatório para podermos adaptar as sugestões." />
                  <p className="mt-4 flex gap-2 rounded-xl bg-surface2 p-3 text-xs leading-relaxed text-mute"><ShieldCheck className="h-4 w-4 shrink-0 text-lime" />As respostas ficam apenas nesta página e não são guardadas. Se criares uma conta, poderás optar por guardá-las com consentimento explícito.</p>
                </div>}

                <div className="mt-8 flex gap-3 border-t border-line pt-5">
                  <Button type="button" variant="outline" size="lg" disabled={step === 0} onClick={() => { setStep((current) => current - 1); setErrors({}) }}><ArrowLeft className="h-4 w-4" />Voltar</Button>
                  <Button type="submit" size="lg" className="flex-1">{step === STEPS.length - 1 ? 'Ver a minha avaliação' : 'Continuar'}<ArrowRight className="h-4 w-4" /></Button>
                </div>
              </form>
            </Card>
            <p className="mx-auto mt-5 flex max-w-2xl items-start justify-center gap-2 text-center text-xs leading-relaxed text-neutral-500"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-lime/70" />A avaliação é informativa e não substitui aconselhamento médico. As recomendações não diagnosticam condições nem prescrevem tratamentos.</p>
          </div>
        )}
      </main>
    </div>
  )
}
