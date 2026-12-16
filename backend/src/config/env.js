import 'dotenv/config'

const isProd = process.env.NODE_ENV === 'production'

if (isProd && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET é obrigatório em produção.')
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3333),
  jwtSecret: process.env.JWT_SECRET ?? 'segredo-apenas-para-desenvolvimento',
  jwtExpires: process.env.JWT_EXPIRES ?? '7d',
  corsOrigin: (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(','),
  bcryptRounds: 10,
  rateLimit: process.env.DISABLE_RATE_LIMIT !== '1',
  db: {
    dialect: process.env.DB_DIALECT ?? 'mysql',
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    name: process.env.DB_NAME ?? 'movia',
    user: process.env.DB_USER ?? 'movia',
    pass: process.env.DB_PASS ?? '',
    ssl: process.env.DB_SSL === 'true',
    storage: process.env.DB_STORAGE ?? './movia.sqlite',
  },
}
