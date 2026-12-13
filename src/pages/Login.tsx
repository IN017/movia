import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { AuthLayout } from '../layouts/AuthLayout'
import { Button, Checkbox, Input, Modal, Notice } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../services/api'
import { IMG, emailOk } from '../lib/utils'
import { useAuth as useAuthContext } from '../hooks/useAuth'

function Forgot({ open, onClose, initial }: { open: boolean; onClose: () => void; initial: string }) {
  const { forgotPassword } = useAuthContext()
  const [email, setEmail] = useState(initial)
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!emailOk(email)) return setErr('Introduz um e-mail válido.')
    setErr(''); setBusy(true)
    try {
      await forgotPassword(email)
      setSent(true)
    } catch (er) {
      setErr((er as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal open={open} onClose={() => { onClose(); setSent(false) }} title="Recuperar palavra-passe">
      {sent ? <Notice tone="success">Se existir uma conta com {email}, enviámos as instruções de recuperação.</Notice> : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <p className="text-sm text-mute">Indica o teu e-mail e enviamos-te um link para definires uma nova palavra-passe.</p>
          <Input label="E-mail" type="email" value={email} error={err} onChange={(e) => setEmail(e.target.value)} icon={<Mail className="h-4 w-4" />} />
          <Button type="submit" full loading={busy}>Enviar instruções</Button>
        </form>
      )}
    </Modal>
  )
}

export default function Login() {
  const { user, login, loginDemo } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const from = (loc.state as { from?: string } | null)?.from ?? '/app'
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [errs, setErrs] = useState<{ email?: string; pw?: string }>({})
  const [formErr, setFormErr] = useState('')
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(false)

  if (user && !ok) return <Navigate to={from} replace />

  const validate = (e = email, p = pw) => {
    const x: typeof errs = {}
    if (!e) x.email = 'Indica o teu e-mail.'; else if (!emailOk(e)) x.email = 'Formato de e-mail inválido.'
    if (!p) x.pw = 'Indica a palavra-passe.'; else if (p.length < 6) x.pw = 'Mínimo de 6 caracteres.'
    setErrs(x); return !Object.keys(x).length
  }
  const done = () => { setOk(true); setTimeout(() => nav(from, { replace: true }), 700) }
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setFormErr('')
    if (!validate()) return
    setBusy(true)
    try { await login(email, pw, remember); done() } catch (er) { setFormErr((er as Error).message); setBusy(false) }
  }
  const demo = async () => { setBusy(true); setFormErr(''); await loginDemo(); done() }

  return (
    <AuthLayout title="Bem-vindo de volta" subtitle="Entra para continuares a tua evolução." image={IMG.heroAlt} quote="A disciplina é a ponte entre os teus objectivos e os teus resultados.">
      <form onSubmit={submit} noValidate className="space-y-5">
        {formErr && <Notice tone="error">{formErr}</Notice>}
        {ok && <Notice tone="success">Sessão iniciada! A redireccionar…</Notice>}
        <Input label="E-mail" type="email" autoComplete="email" placeholder="o.teu@email.com" value={email} icon={<Mail className="h-4 w-4" />}
          error={errs.email} success={!!email && !errs.email && emailOk(email)}
          onChange={(e) => { setEmail(e.target.value); if (errs.email) validate(e.target.value, pw) }} onBlur={() => email && validate()} />
        <Input label="Palavra-passe" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••" value={pw} icon={<Lock className="h-4 w-4" />}
          error={errs.pw} onChange={(e) => { setPw(e.target.value); if (errs.pw) validate(email, e.target.value) }}
          right={<button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'} className="rounded-lg p-2 text-mute hover:text-white">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>} />
        <div className="flex items-center justify-between gap-3">
          <Checkbox checked={remember} onChange={setRemember}>Manter sessão iniciada</Checkbox>
          <button type="button" onClick={() => setForgot(true)} className="text-sm font-semibold text-lime hover:underline">Esqueceste a palavra-passe?</button>
        </div>
        <Button type="submit" size="lg" full loading={busy}>Entrar</Button>

        <div className="flex items-center gap-4 text-xs text-neutral-500"><span className="h-px flex-1 bg-line" />ou<span className="h-px flex-1 bg-line" /></div>
        <Button type="button" variant="outline" full onClick={demo} disabled={busy}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden><path fill="currentColor" d="M21.35 11.1H12v3.2h5.35c-.5 2.4-2.5 3.7-5.35 3.7a6 6 0 1 1 0-12c1.5 0 2.8.5 3.8 1.4l2.3-2.3A9.4 9.4 0 0 0 12 2.5a9.5 9.5 0 1 0 0 19c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.1z" /></svg>
          Continuar com Google (simulado)
        </Button>
        <div className="rounded-xl border border-dashed border-line p-4 text-xs text-mute">
          <p className="font-bold text-white">Conta de demonstração</p>
          <p className="mt-1">{DEMO_EMAIL} · {DEMO_PASSWORD}</p>
          <button type="button" className="mt-2 font-bold text-lime hover:underline" onClick={() => { setEmail(DEMO_EMAIL); setPw(DEMO_PASSWORD); setErrs({}); setFormErr('') }}>Preencher automaticamente</button>
        </div>
        <p className="text-center text-sm text-mute">Ainda não tens conta? <Link to="/registo" className="font-bold text-lime hover:underline">Criar conta</Link></p>
      </form>
      <Forgot open={forgot} onClose={() => setForgot(false)} initial={email} />
    </AuthLayout>
  )
}
