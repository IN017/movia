import { ZodError } from 'zod'

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

export const notFound = (_req, res) => res.status(404).json({ error: { message: 'Rota não encontrada.' } })

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    return res.status(400).json({ error: { message: 'Dados inválidos.', details } })
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { message: err.message, details: err.details } })
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: { message: 'JSON inválido.' } })
  if (err.type === 'entity.too.large') return res.status(413).json({ error: { message: 'Pedido demasiado grande.' } })
  console.error(err)
  res.status(500).json({ error: { message: 'Erro interno do servidor.' } })
}

export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
