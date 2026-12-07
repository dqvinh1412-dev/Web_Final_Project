import cors from 'cors'
import 'dotenv/config'
import express from 'express'
import { authRouter } from './routes/auth.routes.js'
import { catalogRouter } from './routes/catalog.routes.js'
import { neonRouter } from './routes/neon.routes.js'

const app = express()
const PORT = Number(process.env.PORT) || 4000
const allowedOrigins = new Set(
  (process.env.CORS_ALLOWED_ORIGINS || process.env.FRONTEND_URL || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',').map(origin => origin.trim().replace(/\/$/, '')).filter(Boolean),
)
app.disable('x-powered-by')

app.use(
  cors({
    origin: (origin, next) => next(null, Boolean(origin && allowedOrigins.has(origin))),
    credentials: true,
  }),
)
app.use(express.json({ limit: '32kb' }))

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'anime-sub-postgresql-backend',
    database: 'PostgreSQL (Prisma ORM)',
    timestamp: new Date().toISOString(),
  })
})

// Mount Auth, Catalog & Neon Services API routers
app.use('/auth', authRouter)
app.use('/api', catalogRouter)
app.use('/api/neon', neonRouter)

// Centralized error handler
app.use((err, _req, res, _next) => {
  const status = Number.isInteger(err.status) && err.status >= 400 && err.status <= 599 ? err.status : 500
  console.error('[Backend request failed]', status)
  res.status(status).json({ message: status >= 500 ? 'Internal server error.' : 'Invalid request.' })
})

app.listen(PORT, () => {
  console.log(`🚀 Anime Sub PostgreSQL Backend running at http://localhost:${PORT}`)
})
