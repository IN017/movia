import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, BedDouble, Check, Dumbbell, Flame, Heart, Menu, Quote, Salad, Smartphone, Star, Target, Users, X, Droplets, MapPin, Mail, Phone } from 'lucide-react'
import { Logo } from '../components/Logo'
import { Button, Card, Img, Input, Notice, Textarea } from '../components/ui'
import { IMG, emailOk } from '../lib/utils'

const LINKS = [['Início', '#inicio'], ['Funcionalidades', '#funcionalidades'], ['Sobre nós', '#sobre'], ['Contactos', '#contactos']]

function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/5 bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo />
        <nav aria-label="Principal" className="hidden items-center gap-8 md:flex">
          {LINKS.map(([l, h]) => <a key={h} href={h} className="text-sm font-semibold text-mute transition-colors hover:text-white">{l}</a>)}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Button to="/entrar" variant="ghost" size="sm">Entrar</Button>
          <Button to="/registo" size="sm">Criar conta</Button>
        </div>
        <button className="rounded-lg p-2 md:hidden" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="animate-fadeUp border-t border-line bg-ink px-5 pb-6 pt-3 md:hidden">
          {LINKS.map(([l, h]) => <a key={h} href={h} onClick={() => setOpen(false)} className="block border-b border-line py-3.5 font-semibold">{l}</a>)}
          <div className="mt-5 grid grid-cols-2 gap-3"><Button to="/entrar" variant="outline">Entrar</Button><Button to="/registo">Criar conta</Button></div>
        </div>
      )}
    </header>
  )
}

const FEATURES = [
  { icon: Dumbbell, t: 'Treinos inteligentes', d: 'Planos por grupo muscular, com séries, repetições e tempos de descanso. Regista cada sessão em segundos.' },
  { icon: Salad, t: 'Plano alimentar', d: 'Refeições diárias, macros, calorias e hidratação num único painel, adaptado à comida do dia-a-dia.' },
  { icon: BarChart3, t: 'Progresso visível', d: 'Gráficos de peso, medidas e actividade — semanais, mensais e anuais — para veres a evolução real.' },
  { icon: Target, t: 'Hábitos que ficam', d: 'Rotinas diárias, sequência de dias activos e metas que transformam motivação em consistência.' },
  { icon: BedDouble, t: 'Descanso e recuperação', d: 'Regista o sono, planeia dias de recuperação e treina quando o corpo está pronto.' },
  { icon: Users, t: 'Comunidade', d: 'Partilha conquistas, entra em desafios e inspira-te com quem treina contigo.' },
]

const TESTIMONIALS = [
  { n: 'Mariana T.', r: 'Luanda · 8 meses na MOVIA', t: 'Pela primeira vez consigo ver o meu progresso todo no mesmo sítio. Treino, comida e sono — finalmente faz sentido.' },
  { n: 'Edson K.', r: 'Benguela · 5 meses na MOVIA', t: 'Os planos são claros e o registo é rápido. Já não falho treinos porque a sequência de dias não me deixa desistir.' },
  { n: 'Beatriz G.', r: 'Huambo · 3 meses na MOVIA', t: 'Comecei do zero em casa. O onboarding montou-me um plano à medida e a comunidade deu-me a motivação que faltava.' },
]

function Contact() {
  const [f, setF] = useState({ name: '', email: '', msg: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const x: Record<string, string> = {}
    if (f.name.trim().length < 2) x.name = 'Indica o teu nome.'
    if (!emailOk(f.email)) x.email = 'E-mail inválido.'
    if (f.msg.trim().length < 10) x.msg = 'Escreve pelo menos 10 caracteres.'
    setErr(x); setOk(false)
    if (Object.keys(x).length) return
    setBusy(true)
    setTimeout(() => { setBusy(false); setOk(true); setF({ name: '', email: '', msg: '' }) }, 900)
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Input label="Nome" value={f.name} error={err.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />
      <Input label="E-mail" type="email" value={f.email} error={err.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" />
      <Textarea label="Mensagem" value={f.msg} error={err.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} />
      {ok && <Notice tone="success">Mensagem enviada! Respondemos em até 24 horas.</Notice>}
      <Button type="submit" loading={busy} full>Enviar mensagem</Button>
    </form>
  )
}

export default function Landing() {
  return (
    <div className="overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section id="inicio" className="relative isolate pt-16">
        <div className="absolute inset-0 -z-10">
          <Img src={IMG.hero} alt="" eager className="h-full w-full opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/70 to-ink" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/60 to-transparent" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.1fr_.9fr] lg:pb-28 lg:pt-24">
          <div className="animate-fadeUp">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-lime">
              <Flame className="h-3.5 w-3.5" />Plataforma de estilo de vida activo
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Transforma os teus hábitos. <span className="text-lime">Constrói uma vida mais saudável.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-neutral-300">
              A MOVIA junta treino, alimentação, descanso e acompanhamento da evolução num só lugar — para que cada dia conte rumo ao teu objectivo.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button to="/registo" size="lg">Começar agora <ArrowRight className="h-5 w-5" /></Button>
              <Button href="#funcionalidades" variant="outline" size="lg">Ver funcionalidades</Button>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-mute">
              {['Gratuito para começar', 'Sem cartão de crédito', 'Cancela quando quiseres'].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-lime" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line shadow-glow">
              <Img src={IMG.heroAlt} alt="Atleta a treinar no ginásio" eager className="h-full w-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
            </div>
            <Card className="absolute -bottom-5 -left-3 w-56 animate-fadeUp !bg-surface/95 backdrop-blur sm:-left-8">
              <p className="label">Sequência activa</p>
              <p className="mt-1 flex items-center gap-2 text-3xl font-extrabold"><Flame className="h-6 w-6 text-lime" />18 dias</p>
            </Card>
            <Card className="absolute -right-2 top-8 w-48 animate-fadeUp !bg-surface/95 backdrop-blur sm:-right-6">
              <p className="label">Treino de hoje</p>
              <p className="mt-1 font-bold">Push · 60 min</p>
              <div className="mt-3 h-2 rounded-full bg-surface2"><div className="h-full w-3/4 rounded-full bg-lime" /></div>
            </Card>
          </div>
        </div>
      </section>

      {/* Funcionalidades */}
      <section id="funcionalidades" className="mx-auto max-w-7xl scroll-mt-16 px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="label text-lime">Funcionalidades</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Tudo o que precisas para te moveres melhor</h2>
          <p className="mt-4 text-mute">Ferramentas pensadas para quem quer resultados reais e consistentes — do primeiro treino à rotina consolidada.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, t, d }) => (
            <Card key={t} hover className="p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-lime/15 text-lime"><Icon className="h-6 w-6" /></span>
              <h3 className="mt-5 text-lg font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">{d}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Três pilares */}
      <section className="border-y border-line bg-surface/40 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="label text-lime">Os três pilares</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Actividade física, alimentação e descanso</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { img: IMG.gym3, icon: Dumbbell, t: 'Actividade física', d: 'Musculação, corrida, HIIT ou treino em casa. Planos ajustados ao teu nível, local e tempo disponível.' },
              { img: IMG.food, icon: Salad, t: 'Alimentação', d: 'Come melhor sem complicar: regista refeições, acompanha macros e descobre sugestões saudáveis.' },
              { img: IMG.run, icon: BedDouble, t: 'Descanso', d: 'O músculo cresce a descansar. Monitoriza o sono e agenda dias de recuperação inteligentes.' },
            ].map(({ img, icon: Icon, t, d }) => (
              <article key={t} className="group overflow-hidden rounded-3xl border border-line bg-surface">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Img src={img} alt={t} className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
                  <span className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-xl bg-lime text-ink"><Icon className="h-5 w-5" /></span>
                </div>
                <div className="p-6"><h3 className="text-xl font-bold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-mute">{d}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Benefícios */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2">
        <div className="relative">
          <div className="aspect-square overflow-hidden rounded-3xl border border-line"><Img src={IMG.gymWoman} alt="Mulher a treinar" className="h-full w-full" /></div>
          <Card className="absolute -bottom-5 right-4 flex items-center gap-3 !bg-surface/95 backdrop-blur">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime/15 text-lime"><Droplets /></span>
            <div><p className="text-xl font-extrabold">8/8 copos</p><p className="text-xs text-mute">Meta de hidratação cumprida</p></div>
          </Card>
        </div>
        <div>
          <p className="label text-lime">Porquê a MOVIA</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Benefícios que sentes desde a primeira semana</h2>
          <ul className="mt-8 space-y-5">
            {[
              ['Mais consistência', 'Sequências, lembretes e metas diárias mantêm-te no caminho.'],
              ['Decisões baseadas em dados', 'Vê o que funciona nos teus gráficos e ajusta com confiança.'],
              ['Tudo num só lugar', 'Chega de apps separadas para treino, comida e sono.'],
              ['Motivação partilhada', 'Uma comunidade que celebra cada conquista contigo.'],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime text-ink"><Check className="h-4 w-4" /></span>
                <div><p className="font-bold">{t}</p><p className="text-sm text-mute">{d}</p></div>
              </li>
            ))}
          </ul>
          <Button to="/registo" className="mt-9">Criar a minha conta <ArrowRight className="h-4 w-4" /></Button>
        </div>
      </section>

      {/* Testemunhos */}
      <section className="border-y border-line bg-surface/40 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="label text-lime">Testemunhos</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Quem se move, sente a diferença</h2>
            <p className="mt-2 text-xs text-neutral-500">Testemunhos ilustrativos, para fins de demonstração.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <Card key={t.n} className="flex flex-col p-6">
                <Quote className="h-7 w-7 text-lime" />
                <p className="mt-4 flex-1 leading-relaxed text-neutral-200">{t.t}</p>
                <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lime font-extrabold text-ink">{t.n[0]}</span>
                  <div className="flex-1"><p className="font-bold">{t.n}</p><p className="text-xs text-mute">{t.r}</p></div>
                  <span className="flex text-lime" aria-label="5 estrelas">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Sobre nós */}
      <section id="sobre" className="mx-auto grid max-w-7xl scroll-mt-16 gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2">
        <div>
          <p className="label text-lime">Sobre nós</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Move-te hoje. Vive melhor amanhã.</h2>
          <p className="mt-5 leading-relaxed text-mute">A MOVIA nasceu da convicção de que saúde não é um evento — é uma sequência de pequenas decisões diárias. Criámos uma plataforma que torna essas decisões simples, visíveis e motivadoras.</p>
          <p className="mt-4 leading-relaxed text-mute">Combinamos o rigor do treino de força com a leveza de uma experiência digital moderna, pensada para a realidade e para o dia-a-dia de quem quer evoluir.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[['+25 mil', 'membros activos', Users], ['1,2 M', 'treinos registados', Dumbbell], ['94 %', 'mantêm a rotina após 30 dias', Heart], ['4,9', 'avaliação média', Star]].map(([v, l, I]) => {
            const Icon = I as typeof Users
            return <Card key={l as string} className="p-6"><Icon className="h-6 w-6 text-lime" /><p className="mt-4 text-3xl font-extrabold">{v as string}</p><p className="mt-1 text-sm text-mute">{l as string}</p></Card>
          })}
        </div>
      </section>

      {/* CTA final */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="relative isolate overflow-hidden rounded-3xl border border-lime/20 px-6 py-16 text-center sm:px-16">
          <Img src={IMG.gym} alt="" className="absolute inset-0 -z-20 h-full w-full opacity-30" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-ink/90 via-ink/80 to-lime/20" />
          <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-5xl">O melhor dia para começar é hoje.</h2>
          <p className="mx-auto mt-4 max-w-xl text-neutral-300">Cria a tua conta em menos de um minuto e recebe um plano à medida do teu objectivo.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button to="/registo" size="lg">Começar agora <ArrowRight className="h-5 w-5" /></Button>
            <Button to="/entrar" variant="outline" size="lg">Já tenho conta</Button>
          </div>
        </div>
      </section>

      {/* Contactos */}
      <section id="contactos" className="mx-auto grid max-w-7xl scroll-mt-16 gap-12 px-5 pb-24 sm:px-8 lg:grid-cols-2">
        <div>
          <p className="label text-lime">Contactos</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Fala connosco</h2>
          <p className="mt-4 max-w-md text-mute">Dúvidas, parcerias ou sugestões? A nossa equipa responde em até 24 horas.</p>
          <ul className="mt-8 space-y-4 text-sm">
            <li className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-lime"><Mail className="h-5 w-5" /></span>ola@movia.ao</li>
            <li className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-lime"><Phone className="h-5 w-5" /></span>+244 900 000 000</li>
            <li className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-lime"><MapPin className="h-5 w-5" /></span>Luanda, Angola</li>
            <li className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-lime"><Smartphone className="h-5 w-5" /></span>App móvel em breve</li>
          </ul>
        </div>
        <Card className="p-6 sm:p-8"><Contact /></Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-surface/40">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-mute">Move-te hoje. Vive melhor amanhã. A plataforma para um estilo de vida activo e saudável.</p>
          </div>
          {[
            ['Plataforma', [['Funcionalidades', '#funcionalidades'], ['Sobre nós', '#sobre'], ['Contactos', '#contactos']]],
            ['Conta', [['Entrar', '/entrar'], ['Criar conta', '/registo']]],
            ['Legal', [['Termos e condições', '#contactos'], ['Privacidade', '#contactos'], ['Cookies', '#contactos']]],
          ].map(([h, ls]) => (
            <div key={h as string}>
              <p className="label">{h as string}</p>
              <ul className="mt-4 space-y-3 text-sm">
                {(ls as string[][]).map(([l, to]) => (
                  <li key={l}>{to.startsWith('/') ? <Link to={to} className="text-neutral-300 hover:text-lime">{l}</Link> : <a href={to} className="text-neutral-300 hover:text-lime">{l}</a>}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-line py-6 text-center text-xs text-neutral-500">© {new Date().getFullYear()} MOVIA. Todos os direitos reservados.</div>
      </footer>
    </div>
  )
}
