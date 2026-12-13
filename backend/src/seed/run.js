import { sequelize } from '../models/index.js'
import { ensureCatalog } from './catalog.js'
import { seedDemo, DEMO_EMAIL, DEMO_PASSWORD } from './demo.js'

const reset = process.argv.includes('--reset')
await sequelize.authenticate()
await sequelize.sync({ force: reset })
await ensureCatalog()
await seedDemo()
console.log(`Base de dados pronta${reset ? ' (recriada)' : ''}. Conta demo: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
await sequelize.close()
