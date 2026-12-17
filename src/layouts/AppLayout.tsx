import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, BedDouble, CalendarCheck, Dumbbell, HeartPulse, LayoutDashboard, LogOut, Menu, Salad, Settings, ShieldCheck, TrendingUp, User, Users, X } from 'lucide-react'
import { Logo } from '../components/Logo'
import { Avatar } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { useResource } from '../hooks/useResource'
import { cn } from '../lib/utils'

const NAV = [
  { to: '/app', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/app/treinos', label: 'Meus treinos', icon: Dumbbell },
  { to: '/app/alimentacao', label: 'Plano alimentar', icon: Salad },
  { to: '/app/progresso', label: 'Progresso', icon: TrendingUp },
  { to: '/app/habitos', label: 'Hábitos saudáveis', icon: CalendarCheck },
  { to: '/app/descanso', label: 'Descanso e recuperação', icon: BedDouble },
  { to: '/app/comunidade', label: 'Comunidade', icon: Users },
  { to: '/app/notificacoes', label: 'Notificações', icon: Bell },
  { to: '/app/perfil', label: 'Meu perfil', icon: User },
  { to: '/app/definicoes', label: 'Definições', icon: Settings },
]
const BOTTOM = [{ ...NAV[0], short: 'Início' }, { ...NAV[1], short: 'Treinos' }, { ...NAV[2], short: 'Nutrição' }, { ...NAV[3], short: 'Progresso' }]
const ADMIN_BOTTOM = [{ to: '/admin', short: 'Admin', icon: ShieldCheck }, { ...NAV[8], short: 'Perfil' }, { ...NAV[9], short: 'Definições' }]

function NavItems({ onNavigate, unread, isAdmin }: { onNavigate?: () => void; unread: number; isAdmin: boolean }) {
  const visibleItems = isAdmin ? NAV.filter(({ to }) => to === '/app/perfil' || to === '/app/definicoes') : NAV
  return (
    <nav aria-label="Principal" className="flex flex-col gap-1">
      {visibleItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} onClick={onNavigate}
          className={({ isActive }) => cn('group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors',
            isActive ? 'bg-lime text-ink' : 'text-mute hover:bg-white/5 hover:text-white')}>
          <Icon className="h-5 w-5 shrink-0" />
          <span className="flex-1">{label}</span>
          {to.endsWith('notificacoes') && unread > 0 && <span className="rounded-full bg-lime px-2 py-0.5 text-[11px] font-extrabold text-ink group-[.bg-lime]:bg-ink group-[.bg-lime]:text-lime">{unread}</span>}
        </NavLink>
      ))}
      {isAdmin && <NavLink to="/admin" onClick={onNavigate} className={({ isActive }) => cn('group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors', isActive ? 'bg-lime text-ink' : 'text-mute hover:bg-white/5 hover:text-white')}><ShieldCheck className="h-5 w-5 shrink-0" /><span className="flex-1">Administração</span></NavLink>}
    </nav>
  )
}

export default function AppLayout() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const nav = useNavigate()
  const [drawer, setDrawer] = useState(false)
  const notifs = useResource('notifications')
  const profile = useResource('profile')

  useEffect(() => { setDrawer(false); window.scrollTo(0, 0); notifs.reload() /* eslint-disable-next-line */ }, [pathname])
  useEffect(() => { document.body.style.overflow = drawer ? 'hidden' : '' }, [drawer])

  if (!user) return <Navigate to="/entrar" replace state={{ from: pathname }} />
  if (user.role === 'admin' && pathname !== '/app/perfil' && pathname !== '/app/definicoes') return <Navigate to="/admin" replace />
  if (user.role !== 'admin' && profile.data && !profile.data.onboarded && !pathname.startsWith('/app/definicoes')) return <Navigate to="/onboarding" replace />

  const unread = notifs.data?.filter((n) => !n.read).length ?? 0
  const out = () => { logout(); nav('/', { replace: true }) }

  return (
    <div className="min-h-screen lg:pl-72">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-line bg-ink p-5 lg:flex">
        <Logo to="/app" className="mb-8 px-2" />
        <div className="-mr-2 flex-1 overflow-y-auto pr-2"><NavItems unread={unread} isAdmin={user?.role === 'admin'} /></div>
        <button onClick={out} className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-mute transition-colors hover:bg-red-500/10 hover:text-red-400">
          <LogOut className="h-5 w-5" />Terminar sessão
        </button>
      </aside>

      {/* Topo */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-ink/85 px-4 backdrop-blur-lg sm:px-6 lg:px-10">
        <div className="lg:hidden"><Logo to="/app" /></div>
        <p className="hidden text-sm text-mute lg:block">Move-te hoje. Vive melhor amanhã.</p>
        <div className="flex items-center gap-2">
          {user.role !== 'admin' && <Link to="/app/notificacoes" aria-label={`Notificações${unread ? `, ${unread} por ler` : ''}`} className="relative rounded-xl p-2.5 text-mute transition-colors hover:bg-white/5 hover:text-white">
            <Bell className="h-5 w-5" />
            {unread > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-lime px-1 text-[10px] font-extrabold text-ink">{unread}</span>}
          </Link>}
          <Link to="/app/perfil" aria-label="Meu perfil"><Avatar name={user.name} size={38} /></Link>
          <button onClick={() => setDrawer(true)} aria-label="Abrir menu" className="rounded-xl p-2.5 text-mute hover:bg-white/5 hover:text-white lg:hidden"><Menu className="h-5 w-5" /></button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8"><Outlet /></main>

      {/* Navegação inferior mobile */}
      <nav aria-label="Navegação rápida" className={cn('fixed inset-x-0 bottom-0 z-30 grid border-t border-line bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden', user.role === 'admin' ? 'grid-cols-3' : 'grid-cols-5')}>
        {(user.role === 'admin' ? ADMIN_BOTTOM : BOTTOM).map((item) => (
          <NavLink key={item.to} to={item.to} end={'end' in item ? item.end : false} className={({ isActive }) => cn('flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold', isActive ? 'text-lime' : 'text-mute')}>
            <item.icon className="h-5 w-5" />{item.short}
          </NavLink>
        ))}
        {user.role !== 'admin' && <button onClick={() => setDrawer(true)} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold text-mute"><HeartPulse className="h-5 w-5" />Mais</button>}
      </nav>

      {/* Drawer mobile */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/70" onClick={() => setDrawer(false)} />
          <div className="animate-fadeUp absolute inset-y-0 right-0 flex w-[85%] max-w-sm flex-col overflow-y-auto border-l border-line bg-ink p-5">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3"><Avatar name={user.name} size={44} /><div><p className="font-bold">{user.name}</p><p className="text-xs text-mute">{user.email}</p></div></div>
              <button onClick={() => setDrawer(false)} aria-label="Fechar menu" className="rounded-lg p-2 text-mute hover:bg-white/5"><X className="h-5 w-5" /></button>
            </div>
            <NavItems unread={unread} isAdmin={user?.role === 'admin'} onNavigate={() => setDrawer(false)} />
            <button onClick={out} className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-red-400 hover:bg-red-500/10"><LogOut className="h-5 w-5" />Terminar sessão</button>
          </div>
        </div>
      )}
    </div>
  )
}
