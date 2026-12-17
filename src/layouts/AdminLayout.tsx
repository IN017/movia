import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { BarChart3, Dumbbell, Drumstick, Lightbulb, LogOut, Mail, Menu, MessageSquareText, Settings, ShieldCheck, Trophy, User, Users, X } from 'lucide-react'
import { Logo } from '../components/Logo'
import { useAuth } from '../hooks/useAuth'
import { cn } from '../lib/utils'

const items = [
  { to: '/admin', label: 'Resumo', icon: BarChart3, end: true },
  { to: '/admin/utilizadores', label: 'Utilizadores', icon: Users },
  { to: '/admin/treinos', label: 'Treinos', icon: Dumbbell },
  { to: '/admin/alimentos', label: 'Alimentos', icon: Drumstick },
  { to: '/admin/dicas', label: 'Dicas', icon: Lightbulb },
  { to: '/admin/desafios', label: 'Desafios', icon: Trophy },
  { to: '/admin/comunidade', label: 'Comunidade', icon: MessageSquareText },
  { to: '/admin/mensagens', label: 'Mensagens', icon: Mail },
  { to: '/app/perfil', label: 'Meu perfil', icon: User },
  { to: '/app/definicoes', label: 'Definições', icon: Settings },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  if (!user) return <Navigate to="/entrar" replace state={{ from: pathname }} />
  if (!user.role) return <div className="min-h-screen bg-ink p-8 text-mute">A confirmar permissões…</div>
  if (user.role !== 'admin') return <Navigate to="/app" replace />

  const nav = <nav aria-label="Administração" className="flex flex-col gap-1">{items.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors', isActive ? 'bg-lime text-ink' : 'text-mute hover:bg-white/5 hover:text-white')}><Icon className="h-5 w-5" /><span>{label}</span></NavLink>)}</nav>
  return <div className="min-h-screen bg-ink lg:pl-72">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-line bg-ink p-5 lg:flex"><Logo to="/admin" className="mb-5 px-2" /><div className="mb-5 flex items-center gap-2 rounded-xl border border-lime/20 bg-lime/5 p-3 text-sm font-bold text-lime"><ShieldCheck className="h-4 w-4" />Painel de administração</div><div className="flex-1 overflow-y-auto">{nav}</div><Link to="/" className="mt-4 rounded-xl px-3 py-2 text-sm text-mute hover:bg-white/5">Voltar à aplicação</Link><button onClick={logout} className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-400"><LogOut className="h-4 w-4" />Terminar sessão</button></aside>
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-ink/90 px-4 backdrop-blur lg:hidden"><Logo to="/admin" /><button onClick={() => setMenuOpen(true)} aria-label="Abrir menu" className="rounded-xl p-2 text-mute"><Menu /></button></header>
    {menuOpen && <div className="fixed inset-0 z-50 bg-black/70 lg:hidden" onClick={() => setMenuOpen(false)}><div className="absolute inset-y-0 right-0 w-[86%] max-w-sm overflow-y-auto border-l border-line bg-ink p-5" onClick={(e) => e.stopPropagation()}><div className="mb-5 flex items-center justify-between"><Logo to="/admin" /><button onClick={() => setMenuOpen(false)} aria-label="Fechar menu"><X /></button></div>{nav}<Link to="/" onClick={() => setMenuOpen(false)} className="mt-5 block rounded-xl px-3 py-2 text-sm text-mute">Voltar à aplicação</Link><button onClick={() => { setMenuOpen(false); logout() }} className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-400"><LogOut className="h-4 w-4" />Terminar sessão</button></div></div>}
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9"><Outlet /></main>
  </div>
}
