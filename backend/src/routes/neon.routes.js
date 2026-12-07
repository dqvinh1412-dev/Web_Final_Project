import { Router } from 'express'

export const neonRouter = Router()

// Public status reports configuration only and performs no database or external calls.
neonRouter.get('/status', (_req, res) => {
  res.json({ postgres: { configured: Boolean(process.env.DATABASE_URL?.trim()) } })
})
