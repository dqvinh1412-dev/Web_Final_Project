import cors from 'cors'
import 'dotenv/config'
import express from 'express'
import { authRouter } from './routes/auth.routes.js'
import { catalogRouter } from './routes/catalog.routes.js'
import { neonRouter } from './routes/neon.routes.js'

const app = express()
const PORT = Number(process.env.PORT) || 4000

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json())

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
  console.error('[Backend Error]:', err)
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error.',
  })
})

app.listen(PORT, () => {
  console.log(`🚀 Anime Sub PostgreSQL Backend running at http://localhost:${PORT}`)
})
