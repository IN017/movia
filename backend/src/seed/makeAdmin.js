import { sequelize, User } from '../models/index.js'

const email = process.argv[2]?.trim().toLowerCase()
if (!email) {
  console.error('Uso: node src/seed/makeAdmin.js utilizador@dominio.com')
  process.exit(1)
}

try {
  await sequelize.authenticate()
  const user = await User.findOne({ where: { email } })
  if (!user) throw new Error(`Não existe uma conta com o e-mail ${email}. Cria primeiro a conta na MOVIA.`)
  await user.update({ role: 'admin' })
  console.log(`Papel de administrador atribuído a ${user.email}.`)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await sequelize.close()
}
