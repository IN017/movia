import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Calendar, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react'
import { AuthLayout } from '../layouts/AuthLayout'
import { Button, Checkbox, Input, Notice, Select } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { IMG, cn, emailOk, passwordScore, phoneOk } from '../lib/utils'
import { api } from '../services/api'
import type { FitnessAssessment } from '../lib/fitnessAssessment'
import { clearPendingAssessment, getPendingAssessment } from '../lib/assessmentTransfer'

const LEVELS = ['Muito fraca', 'Fraca', 'Razoável', 'Boa', 'Forte']

export default function Register() {
  const { user, register } = useAuth()
  const nav = useNavigate()
  const assessment: FitnessAssessment | null = getPendingAssessment()
  const [f, setF] = useState({ name: '', email: '', phone: '', birth: '', gender: '', pw: '', pw2: '', terms: false })
  const [saveAssessment, setSaveAssessment] = useState(false)
  const [show, setShow] = useState(false)
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [formErr, setFormErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState(false)
  const [accountCreated, setAccountCreated] = useState(false)
  const [assessmentSaved, setAssessmentSaved] = useState(false)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }))

  if (user && !ok && !accountCreated) return <Navigate to="/app" replace />

  const validate = () => {
    const x: Record<string, string> = {}
    if (f.name.trim().split(/\s+/).length < 2) x.name = 'Indica o nome completo (nome e apelido).'
    if (!emailOk(f.email)) x.email = 'E-mail inválido.'
    if (!phoneOk(f.phone)) x.phone = 'Número inválido. Ex.: +244 923 456 789'
    if (!f.birth) x.birth = 'Indica a data de nascimento.'
    else {
      const age = (Date.now() - new Date(f.birth).getTime()) / 31557600000
      if (age < 16) x.birth = 'Tens de ter pelo menos 16 anos.'
      else if (age > 100) x.birth = 'Data inválida.'
    }
    if (f.pw.length < 8) x.pw = 'Mínimo de 8 caracteres.'
    else if (passwordScore(f.pw) < 2) x.pw = 'Combina letras, números e símbolos.'
    if (f.pw2 !== f.pw) x.pw2 = 'As palavras-passe não coincidem.'
    if (!f.terms) x.terms = 'Tens de aceitar os termos e condições.'
    setErrs(x); return !Object.keys(x).length
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setFormErr('')
    if (!validate()) return
    setBusy(true)
    try {
      await register({ name: f.name, email: f.email, phone: f.phone, birth: f.birth, gender: f.gender, password: f.pw })
      setAccountCreated(true)
      setOk(true)
    } catch (er) {
      setFormErr((er as Error).message)
      setBusy(false)
      return
    }

    if (assessment && saveAssessment) {
      try {
        await api.set('assessment', '', { consent: true, data: assessment })
        setAssessmentSaved(true)
        clearPendingAssessment()
      } catch (er) {
        setFormErr(`A conta foi criada, mas não foi possível guardar a avaliação: ${(er as Error).message}`)
        setBusy(false)
        return
      }
    } else {
      clearPendingAssessment()
    }
    setTimeout(() => nav('/onboarding', { replace: true }), 800)
  }

  const retryAssessmentSave = async () => {
    if (!assessment) return
    setBusy(true); setFormErr('')
    try {
      await api.set('assessment', '', { consent: true, data: assessment })
      setAssessmentSaved(true)
      clearPendingAssessment()
      setTimeout(() => nav('/onboarding', { replace: true }), 500)
    } catch (er) {
      setFormErr(`Não foi possível guardar a avaliação: ${(er as Error).message}`)
      setBusy(false)
    }
  }

  const score = passwordScore(f.pw)
  const maxDate = new Date().toISOString().slice(0, 10)

  return (
    <AuthLayout wide title="Cria a tua conta" subtitle="Começa a tua transformação em menos de um minuto." image={IMG.gymWoman} quote="Cada treino é um voto na pessoa em que te queres tornar.">
      <form onSubmit={submit} noValidate className="space-y-4">
        {formErr && <Notice tone="error">{formErr}</Notice>}
        {ok && <Notice tone="success">{assessment && saveAssessment ? assessmentSaved ? 'Conta criada e avaliação guardada com o teu consentimento.' : 'Conta criada. A avaliação ainda não foi guardada.' : 'Conta criada com sucesso! Vamos configurar o teu perfil…'}</Notice>}
        {accountCreated && assessment && saveAssessment && formErr && <>
          <Button type="button" variant="outline" full loading={busy} onClick={retryAssessmentSave}>Tentar guardar a avaliação novamente</Button>
          <Button type="button" variant="ghost" full disabled={busy} onClick={() => { clearPendingAssessment(); setSaveAssessment(false); nav('/onboarding', { replace: true }) }}>Continuar sem guardar a avaliação</Button>
        </>}
        <Input label="Nome completo" autoComplete="name" value={f.name} onChange={set('name')} error={errs.name} icon={<User className="h-4 w-4" />} placeholder="Ex.: Ana Silva" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="E-mail" type="email" autoComplete="email" value={f.email} onChange={set('email')} error={errs.email} icon={<Mail className="h-4 w-4" />} placeholder="o.teu@email.com" />
          <Input label="Telefone" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} error={errs.phone} icon={<Phone className="h-4 w-4" />} placeholder="+244 9XX XXX XXX" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Data de nascimento" type="date" max={maxDate} value={f.birth} onChange={set('birth')} error={errs.birth} icon={<Calendar className="h-4 w-4" />} />
          <Select label="Género" optional value={f.gender} onChange={set('gender')}>
            <option value="">Prefiro não dizer</option><option>Feminino</option><option>Masculino</option><option>Outro</option>
          </Select>
        </div>
        <div>
          <Input label="Palavra-passe" type={show ? 'text' : 'password'} autoComplete="new-password" value={f.pw} onChange={set('pw')} error={errs.pw} icon={<Lock className="h-4 w-4" />}
            right={<button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'} className="rounded-lg p-2 text-mute hover:text-white">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>} />
          {f.pw && (
            <div className="mt-2" aria-live="polite">
              <div className="flex gap-1.5">{[0, 1, 2, 3].map((i) => <span key={i} className={cn('h-1.5 flex-1 rounded-full transition-colors', i < score ? (score < 2 ? 'bg-red-400' : score < 3 ? 'bg-amber-400' : 'bg-lime') : 'bg-surface2')} />)}</div>
              <p className="mt-1.5 text-xs text-mute">Segurança: <b className="text-white">{LEVELS[score]}</b> — usa 8+ caracteres, maiúsculas, números e símbolos.</p>
            </div>
          )}
        </div>
        <Input label="Confirmar palavra-passe" type={show ? 'text' : 'password'} autoComplete="new-password" value={f.pw2} onChange={set('pw2')} error={errs.pw2} success={!!f.pw2 && f.pw2 === f.pw} icon={<Lock className="h-4 w-4" />} />
        <Checkbox checked={f.terms} onChange={(v) => setF({ ...f, terms: v })} error={errs.terms}>
          Li e aceito os <a href="/#contactos" className="font-semibold text-lime hover:underline">Termos e Condições</a> e a <a href="/#contactos" className="font-semibold text-lime hover:underline">Política de Privacidade</a>.
        </Checkbox>
        {assessment && <Checkbox checked={saveAssessment} onChange={setSaveAssessment}>
          Autorizo guardar a avaliação inicial na minha conta MOVIA. Esta autorização é opcional e posso continuar sem guardar estes dados.
        </Checkbox>}
        {!accountCreated && <Button type="submit" size="lg" full loading={busy}>Criar conta</Button>}
        <p className="text-center text-sm text-mute">Já tens conta? <Link to="/entrar" className="font-bold text-lime hover:underline">Entrar</Link></p>
      </form>
    </AuthLayout>
  )
}
