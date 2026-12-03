import { Router } from 'express'
import { prisma } from '../lib/prisma.js'

export const neonRouter = Router()

/**
 * GET /api/neon/status
 * Reports live connectivity and configuration for all provisioned Neon services
 * (Lakebase Postgres, Neon Auth, Object Storage, Functions, AI Gateway, Realtime).
 */
neonRouter.get('/status', async (_req, res, next) => {
  try {
    const [dbCheck, userCount, mediaCount] = await Promise.all([
      prisma.$queryRaw`SELECT current_database() AS database, current_schema() AS schema, NOW() AS server_time`,
      prisma.user.count(),
      prisma.mediaCatalog.count(),
    ])

    const functionHostSuffix = (process.env.NEON_FUNCTION_HOST_SUFFIX || '').replace(/^\.+/, '')
    const branchId = process.env.NEON_BRANCH_ID
    const helloFunctionUrl =
      branchId && functionHostSuffix
        ? `https://${branchId}-hello.${functionHostSuffix}/`
        : null

    let functionHealth = { configured: Boolean(helloFunctionUrl), reachable: false }
    if (helloFunctionUrl) {
      try {
        const fnRes = await fetch(helloFunctionUrl)
        functionHealth = {
          configured: true,
          reachable: fnRes.ok,
          status: fnRes.status,
          url: helloFunctionUrl,
        }
      } catch {
        functionHealth = { configured: true, reachable: false, url: helloFunctionUrl }
      }
    }

    return res.json({
      branch: {
        name: process.env.NEON_BRANCH || 'production',
        id: branchId || null,
      },
      services: {
        postgres: {
          connected: true,
          database: dbCheck?.[0]?.database || 'neondb',
          userCount,
          mediaCount,
        },
        auth: {
          configured: Boolean(process.env.NEON_AUTH_BASE_URL && process.env.NEON_AUTH_JWKS_URL),
          baseUrl: process.env.NEON_AUTH_BASE_URL || null,
        },
        objectStorage: {
          configured: Boolean(
            process.env.AWS_ENDPOINT_URL_S3 &&
              process.env.AWS_ACCESS_KEY_ID &&
              process.env.AWS_SECRET_ACCESS_KEY,
          ),
          endpoint: process.env.AWS_ENDPOINT_URL_S3 || null,
          region: process.env.AWS_REGION || null,
          bucket: 'assets',
        },
        functions: functionHealth,
        aiGateway: {
          configured: Boolean(
            process.env.NEON_AI_GATEWAY_BASE_URL && process.env.NEON_AI_GATEWAY_TOKEN,
          ),
          baseUrl: process.env.NEON_AI_GATEWAY_BASE_URL || null,
        },
        realtime: {
          configured: Boolean(process.env.NEON_REALTIME_URL && process.env.NEON_REALTIME_SECRET),
          url: process.env.NEON_REALTIME_URL || null,
        },
      },
    })
  } catch (err) {
    return next(err)
  }
})
