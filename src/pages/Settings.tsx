import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { Button, Card, Checkbox, Input, Modal, Notice, PageHeader, SectionTitle } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { api, DEMO_EMAIL, storage } from '../services/api'
import { cn } from '../lib/utils'

function Toggle({ on, onChange, label, desc }: { on: boolean; onChange: (v: boolean) => void; label: string; desc: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div><p className="font-semibold">{label}</p><p className="text-sm text-mute">{desc}</p></div>
      <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors', on ? 'bg-lime' : 'bg-surface2')}>
        <span className={cn('absolute top-1 h-5 w-5 rounded-full transition-all', on ? 'left-6 bg-ink' : 'left-1 bg-neutral-400')} />
      </button>
    </div>
  )
}

export default function Settings() {
  const { user, logout } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const key = `movia:${user?.email}:settings`
  const [s, setS] = useState(() => storage.read<{ workout: boolean; water: boolean; community: boolean; email: boolean; units: string }>(key) ?? { workout: true, water: true, community: false, email: true, units: 'metric' })
  const [pwOpen, setPwOpen] = useState(false)
  const [pw, setPw] = useState({ current: '', a: '', b: '' })
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const [delOpen, setDelOpen] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const isDemo = user?.email === DEMO_EMAIL

  const set = (k: keyof typeof s, v: boolean | string) => { const n = { ...s, [k]: v }; setS(n); storage.write(key, n); toast('Preferência guardada.') }
  const changePw = async (e: FormEvent) => {
    e.preventDefault()
    if (isDemo) return setErr('A conta de demonstração não permite alterar a palavra-passe.')
    if (!pw.current) return setErr('Indica a palavra-passe actual.')
    if (pw.a.length < 8) return setErr('Mínimo de 8 caracteres.')
    if (pw.a !== pw.b) return setErr('As palavras-passe não coincidem.')
    try {
      await api.changePassword(pw.current, pw.a)
      setPwOpen(false); setPw({ current: '', a: '', b: '' }); setErr(''); toast('Palavra-passe alterada.')
    } catch (er) {
      setErr((er as Error).message)
    }
  }
  const del = async () => {
    if (!user) return
    if (isDemo) {
      await api.reset()
    } else {
      await api.removeAccount()
    }
    logout()
    nav('/', { replace: true })
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="Definições" subtitle="Gere a tua conta, notificações e preferências." />
      <div className="space-y-6">
        <Card>
          <SectionTitle>Notificações</SectionTitle>
          <div className="divide-y divide-line">
            <Toggle on={s.workout} onChange={(v) => set('workout', v)} label="Lembretes de treino" desc="Aviso no dia e hora dos teus treinos." />
            <Toggle on={s.water} onChange={(v) => set('water', v)} label="Lembretes de hidratação" desc="Ajuda-te a cumprir a meta de 8 copos." />
            <Toggle on={s.community} onChange={(v) => set('community', v)} label="Actividade da comunidade" desc="Gostos, comentários e desafios." />
            <Toggle on={s.email} onChange={(v) => set('email', v)} label="Resumo semanal por e-mail" desc="O teu progresso, todas as segundas." />
          </div>
        </Card>
        <Card>
          <SectionTitle>Unidades</SectionTitle>
          <div className="flex gap-2">
            {[['metric', 'Métrico (kg, cm)'], ['imperial', 'Imperial (lb, in)']].map(([v, l]) => (
              <button key={v} aria-pressed={s.units === v} onClick={() => set('units', v)} className={cn('rounded-xl border px-4 py-3 text-sm font-bold transition-colors', s.units === v ? 'border-lime bg-lime text-ink' : 'border-line text-mute hover:border-lime/50')}>{l}</button>
            ))}
          </div>
        </Card>
        <Card>
          <SectionTitle>Conta</SectionTitle>
          <p className="text-sm text-mute">Sessão iniciada como <b className="text-white">{user?.email}</b></p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => { setErr(''); setPwOpen(true) }}><Lock className="h-4 w-4" />Alterar palavra-passe</Button>
            <Button variant="danger" onClick={() => { setConfirm(false); setDelOpen(true) }}>{isDemo ? 'Repor dados de demonstração' : 'Eliminar conta'}</Button>
          </div>
        </Card>
      </div>

      <Modal open={pwOpen} onClose={() => setPwOpen(false)} title="Alterar palavra-passe">
        <form onSubmit={changePw} className="space-y-4" noValidate>
          {err && <Notice tone="error">{err}</Notice>}
          <Input label="Palavra-passe actual" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          <Input label="Nova palavra-passe" type={show ? 'text' : 'password'} value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} right={<button type="button" onClick={() => setShow(!show)} aria-label="Mostrar/ocultar" className="rounded-lg p-2 text-mute">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>} />
          <Input label="Confirmar nova palavra-passe" type={show ? 'text' : 'password'} value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} />
          <Button type="submit" full size="lg">Guardar</Button>
        </form>
      </Modal>
      <Modal open={delOpen} onClose={() => setDelOpen(false)} title={isDemo ? 'Repor dados de demonstração' : 'Eliminar conta'}>
        <div className="space-y-4">
          <p className="text-sm text-mute">{isDemo ? 'Todos os registos que fizeste na conta de demonstração serão repostos ao estado original e a sessão será terminada.' : 'Esta acção é permanente: todos os teus dados serão apagados.'}</p>
          <Checkbox checked={confirm} onChange={setConfirm}>Compreendo e quero continuar.</Checkbox>
          <Button variant="danger" full disabled={!confirm} onClick={del}>{isDemo ? 'Repor e terminar sessão' : 'Eliminar definitivamente'}</Button>
        </div>
      </Modal>
    </div>
  )
}
