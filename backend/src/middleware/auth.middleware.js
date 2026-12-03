import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'anime_sub_super_secret_jwt_key_2026'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

/**
 * Ký JWT accessToken cho user sau khi đăng nhập thành công (CAP-2, CAP-6)
 */
export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
      provider: user.provider,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN },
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
  try {
    const payload = jwt.verify(token, JWT_SECRET)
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
