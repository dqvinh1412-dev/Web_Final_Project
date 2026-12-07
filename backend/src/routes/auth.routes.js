import { Router } from 'express'
import {
  getCurrentUser,
  googleOAuthRedirect,
  loginUser,
  logoutUser,
  registerUser,
  requestPasswordReset,
  resetPassword,
} from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

export const authRouter = Router()
authRouter.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

authRouter.post('/register', registerUser)
authRouter.post('/login', loginUser)
authRouter.post('/logout', logoutUser)
authRouter.post('/forgot-password', requestPasswordReset)
authRouter.post('/reset-password', resetPassword)
authRouter.get('/me', requireAuth, getCurrentUser)
authRouter.get('/google', googleOAuthRedirect)
