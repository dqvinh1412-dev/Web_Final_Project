import jwt from 'jsonwebtoken'

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'
function jwtSecret() {
  const secret = process.env.JWT_SECRET?.trim()
  return secret && secret.length >= 32 ? secret : undefined
}

export function isJwtConfigured() {
  return Boolean(jwtSecret())
}

/**
 * Ký JWT accessToken cho user sau khi đăng nhập thành công (CAP-2, CAP-6)
 */
export function signAccessToken(user) {
  const secret = jwtSecret()
  if (!secret) throw Object.assign(new Error('Authentication unavailable.'), { status: 503 })
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
      provider: user.provider,
    },
    secret,
    { algorithm: 'HS256', expiresIn: JWT_EXPIRES_IN },
  )
}

/**
 * Middleware bảo vệ các route yêu cầu đăng nhập (CAP-3)
 * Đọc header: Authorization: Bearer <accessToken>
 */
export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Authentication required. Missing Bearer accessToken.',
    })
  }

  const token = authHeader.slice('Bearer '.length).trim()
  const secret = jwtSecret()
  if (!secret) return res.status(503).json({ message: 'Authentication unavailable.' })
  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] })
    if (typeof payload.sub !== 'string' || !payload.sub) throw new Error('Invalid session')
    req.auth = {
      userId: payload.sub,
      email: payload.email,
      fullName: payload.fullName,
    }
    return next()
  } catch {
    return res.status(401).json({
      message: 'Your session expired or token is invalid. Please sign in again.',
    })
  }
}
