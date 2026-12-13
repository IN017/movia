import bcrypt from 'bcryptjs'
import { User, Profile, Notification } from '../models/index.js'

export const DEMO_EMAIL = 'demo@movia.ao'
export const DEMO_PASSWORD = 'movia123'

async function createUser({ name, email, password, role = 'user', level = '', phone = '', birth = null, gender = '' }) {
  const user = await User.create({ name, email, phone, birth, gender, role, passwordHash: await bcrypt.hash(password, 10) })
  await Profile.create({ UserId: user.id, level, onboarded: false })
  return user
}

/** Remove e recria apenas uma conta demo vazia. */
export async function seedDemo() {
  await User.destroy({ where: { email: DEMO_EMAIL } })
  const user = await createUser({
    name: 'Conta demonstração', email: DEMO_EMAIL, password: DEMO_PASSWORD, level: '', phone: '', birth: null, gender: '',
  })
  await Notification.create({ UserId: user.id, title: 'Bem-vindo à MOVIA', text: 'Completa o onboarding para começar.', kind: 'lembrete', read: false })
  return user
}
