import { env } from './config/env.js'
import { createApp } from './app.js'

createApp().listen(env.port, () => {
  console.log(`MOVIA API a correr em http://localhost:${env.port}  (${env.nodeEnv}, ${env.db.dialect})`)
})
