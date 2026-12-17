import { useEffect, useState } from 'react'
import { Activity, Dumbbell, Mail, MessageSquare, UserPlus, Users } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ErrorState, PageHeader, Skeleton, StatCard } from '../../components/ui'
import { adminApi, type AdminStats } from '../../services/admin'

export default function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [error, setError] = useState('')
  const load = () => { setError(''); adminApi.stats().then(setStats).catch((e) => setError(e.message)) }
  useEffect(load, [])
  return <>
    <PageHeader title="Resumo" subtitle="Indicadores gerais da MOVIA." />
    {error ? <ErrorState message={error} onRetry={load} /> : !stats ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-36" />)}</div> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={<Users className="h-5 w-5" />} label="Utilizadores" value={stats.users.toLocaleString('pt-PT')} sub={`${stats.new30} novos nos últimos 30 dias`} />
        <StatCard icon={<UserPlus className="h-5 w-5" />} label="Novos utilizadores · 7 dias" value={stats.new7.toLocaleString('pt-PT')} sub={`${stats.new30} nos últimos 30 dias`} />
        <StatCard icon={<Dumbbell className="h-5 w-5" />} label="Treinos registados" value={stats.workouts.toLocaleString('pt-PT')} />
        <StatCard icon={<MessageSquare className="h-5 w-5" />} label="Publicações" value={stats.posts.toLocaleString('pt-PT')} />
        <StatCard icon={<Mail className="h-5 w-5" />} label="Mensagens por ler" value={stats.unreadMessages.toLocaleString('pt-PT')} />
        <StatCard icon={<Activity className="h-5 w-5" />} label="Registos recentes" value={stats.registrations.reduce((sum, point) => sum + point.count, 0).toLocaleString('pt-PT')} sub="Novos utilizadores nos últimos 30 dias" />
      </div>
      <section className="card mt-6 p-5 sm:p-6"><h2 className="mb-5 text-lg font-bold">Registos de utilizadores · últimos 30 dias</h2><div className="h-72 w-full">{stats.registrations.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={stats.registrations} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}><defs><linearGradient id="adminReg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#B6F23A" stopOpacity={0.35} /><stop offset="100%" stopColor="#B6F23A" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#2A2A2A" vertical={false} /><XAxis dataKey="date" tickFormatter={(v) => v.slice(5)} stroke="#777" tickLine={false} axisLine={false} fontSize={12} /><YAxis allowDecimals={false} stroke="#777" tickLine={false} axisLine={false} fontSize={12} /><Tooltip contentStyle={{ background: '#171717', border: '1px solid #333', borderRadius: 12, color: '#fff' }} labelFormatter={(v) => `Data: ${v}`} /><Area type="monotone" dataKey="count" name="Registos" stroke="#B6F23A" fill="url(#adminReg)" strokeWidth={2} /></AreaChart></ResponsiveContainer> : <p className="pt-10 text-center text-sm text-mute">Ainda não há registos neste período.</p>}</div></section>
    </>}
  </>
}
