import { Sequelize } from 'sequelize'
import mysql2 from 'mysql2'
import { env } from './env.js'

const { db } = env

export const sequelize =
  db.dialect === 'sqlite'
    ? new Sequelize({ dialect: 'sqlite', storage: db.storage, logging: false })
    : new Sequelize(db.name, db.user, db.pass, {
        host: db.host,
        port: db.port,
        dialect: db.dialect,
        dialectModule: mysql2,
        ...(db.ssl ? { dialectOptions: { ssl: { minVersion: 'TLSv1.2' } } } : {}),
        logging: false,
        define: { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' },
      })
