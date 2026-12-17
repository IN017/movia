import { lazy, Suspense } from 'react'
import { Route, Routes, Navigate } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import { Button, Skeleton } from './components/ui'
import { Logo } from './components/Logo'

const Landing = lazy(() => import('./pages/Landing'))
const Assessment = lazy(() => import('./pages/Assessment'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const Onboarding = lazy(() => import('./pages/Onboarding'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Workouts = lazy(() => import('./pages/Workouts'))
const Nutrition = lazy(() => import('./pages/Nutrition'))
const Progress = lazy(() => import('./pages/Progress'))
const Habits = lazy(() => import('./pages/Habits'))
const Community = lazy(() => import('./pages/Community'))
const Profile = lazy(() => import('./pages/Profile'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Settings = lazy(() => import('./pages/Settings'))
const AdminLayout = lazy(() => import('./layouts/AdminLayout'))
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'))
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'))
const AdminCatalog = lazy(() => import('./pages/admin/AdminCatalog'))
const AdminCommunity = lazy(() => import('./pages/admin/AdminCommunity'))
const AdminMessages = lazy(() => import('./pages/admin/AdminMessages'))

const Fallback = () => (
  <div className="space-y-4 p-6" aria-busy="true" aria-label="A carregar">
    <Skeleton className="h-10 w-64" /><Skeleton className="h-40 w-full" /><Skeleton className="h-40 w-full" />
  </div>
)

const NotFound = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
    <Logo />
    <p className="text-7xl font-extrabold text-lime">404</p>
    <p className="text-mute">Esta página não existe — mas o próximo treino está à tua espera.</p>
    <Button to="/">Voltar ao início</Button>
  </div>
)

export default function App() {
  return (
    <Suspense fallback={<Fallback />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/avaliacao" element={<Assessment />} />
        <Route path="/entrar" element={<Login />} />
        <Route path="/registo" element={<Register />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="treinos" element={<Workouts />} />
          <Route path="alimentacao" element={<Nutrition />} />
          <Route path="progresso" element={<Progress />} />
          <Route path="habitos" element={<Habits initial="habitos" />} />
          <Route path="descanso" element={<Habits initial="descanso" />} />
          <Route path="comunidade" element={<Community />} />
          <Route path="notificacoes" element={<Notifications />} />
          <Route path="perfil" element={<Profile />} />
          <Route path="definicoes" element={<Settings />} />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Route>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="utilizadores" element={<AdminUsers />} />
          <Route path="treinos" element={<AdminCatalog kind="plans" />} />
          <Route path="alimentos" element={<AdminCatalog kind="foods" />} />
          <Route path="dicas" element={<AdminCatalog kind="tips" />} />
          <Route path="desafios" element={<AdminCatalog kind="challenges" />} />
          <Route path="comunidade" element={<AdminCommunity />} />
          <Route path="mensagens" element={<AdminMessages />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
