import express from 'express'
import { DataTypes } from 'sequelize'
import cors from 'cors'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler, notFound } from './middleware/errors.js'
import authRoutes from './routes/auth.js'
import catalogRoutes from './routes/catalog.js'
import meRoutes from './routes/me.js'
import communityRoutes from './routes/community.js'
import adminRoutes from './routes/admin.js'
import { sequelize } from './models/index.js'
import { ensureCatalog } from './seed/catalog.js'

let initialization

async function initialize() {
  if (!initialization) {
    initialization = (async () => {
      await sequelize.authenticate()
      await sequelize.sync()
      const contactColumns = await sequelize.getQueryInterface().describeTable('contact_messages')
      if (!contactColumns.isRead) {
        try {
          await sequelize.getQueryInterface().addColumn('contact_messages', 'isRead', { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false })
        } catch (error) {
          const code = error.original?.code ?? error.parent?.code
          if (code !== 'ER_DUP_FIELDNAME' && !/duplicate column name/i.test(error.message)) throw error
        }
      }
      await ensureCatalog()
    })().catch((error) => {
      initialization = undefined
      throw error
    })
  }
  await initialization
}

export function createApp() {
  const app = express()
  app.use(async (_req, _res, next) => {
    try { await initialize(); next() } catch (error) { next(error) }
  })
  app.disable('x-powered-by')
  app.use(helmet())
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || env.corsOrigin.includes(origin)) return callback(null, true)
      return callback(new Error('Origem não autorizada pelo CORS'))
    },
    credentials: false,
  }))
  app.use(express.json({ limit: '200kb' }))

  app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'movia-api', time: new Date().toISOString() }))
  app.use('/api/auth', authRoutes)
  app.use('/api/admin', adminRoutes)
  app.use('/api/me', meRoutes)
  app.use('/api', catalogRoutes)
  app.use('/api', communityRoutes)

  app.use(notFound)
  app.use(errorHandler)
  return app
}
