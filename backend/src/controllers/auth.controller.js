import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma.js'
import { isJwtConfigured, signAccessToken } from '../middleware/auth.middleware.js'

const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/

function toPublicUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    provider: user.provider,
    avatarUrl: user.avatarUrl || undefined,
  }
}

/**
 * POST /auth/register (SPEC-user-auth CAP-1)
 */
export async function registerUser(req, res, next) {
  if (!isJwtConfigured()) return res.status(503).json({ message: 'Authentication unavailable.' })
  try {
    const fullName = String(req.body?.fullName || '').trim()
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')

    if (fullName.length < 2) {
      return res.status(400).json({ message: 'Full name must be at least 2 characters.' })
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'Please enter a valid email address.' })
    }
    if (!PASSWORD_RULE.test(password)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and include 1 letter and 1 number.',
      })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return res.status(409).json({
        message: 'An account with this email already exists.',
      })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const created = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        provider: 'credentials',
      },
    })

    return res.status(201).json({ user: toPublicUser(created) })
  } catch (err) {
    return next(err)
  }
}

/**
 * POST /auth/login (SPEC-user-auth CAP-2)
 */
export async function loginUser(req, res, next) {
  if (!isJwtConfigured()) return res.status(503).json({ message: 'Authentication unavailable.' })
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password. Please check your details and try again.',
      })
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password. Please check your details and try again.',
      })
    }

    const accessToken = signAccessToken(user)
    return res.json({
      accessToken,
      user: toPublicUser(user),
    })
  } catch (err) {
    return next(err)
  }
}

/**
 * POST /auth/logout (SPEC-user-auth CAP-3)
 */
export async function logoutUser(_req, res) {
  return res.json({ message: 'Signed out successfully.' })
}

/**
 * GET /auth/me (SPEC-user-auth CAP-3)
 */
export async function getCurrentUser(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.auth.userId },
    })
    if (!user) {
      return res.status(401).json({
        message: 'Your session expired. Please sign in again.',
      })
    }
    return res.json(toPublicUser(user))
  } catch (err) {
    return next(err)
  }
}

/**
 * POST /auth/forgot-password (SPEC-user-auth CAP-5)
 */
export function requestPasswordReset(_req, res) {
  return res.status(503).json({ message: 'Password reset email delivery is unavailable.' })
}

/**
 * POST /auth/reset-password (SPEC-user-auth CAP-7)
 */
export async function resetPassword(req, res, next) {
  try {
    const token = String(req.body?.token || '').trim()
    const newPassword = String(req.body?.newPassword || '')

    if (!token) {
      return res.status(400).json({
        message: 'This reset link is invalid or has expired. Request a new link to continue.',
      })
    }
    if (!PASSWORD_RULE.test(newPassword)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and include 1 letter and 1 number.',
      })
    }

    const tokenRecord = await prisma.passwordResetToken.findUnique({
      where: { token },
    })

    if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
      return res.status(400).json({
        message: 'This reset link is invalid or has expired. Request a new link to continue.',
      })
    }

    const passwordHash = await bcrypt.hash(newPassword, 10)
    await prisma.$transaction([
      prisma.user.update({
        where: { id: tokenRecord.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.delete({
        where: { id: tokenRecord.id },
      }),
    ])

    return res.json({
      message: 'Password updated — sign in with your new password.',
    })
  } catch (err) {
    return next(err)
  }
}

/**
 * GET /auth/google (SPEC-user-auth CAP-6)
 * Xử lý OAuth Redirect về SPA `/auth/callback?token=<accessToken>`
 */
export function googleOAuthRedirect(_req, res) {
  return res.status(503).json({ message: 'Google sign-in is not configured.' })
}
