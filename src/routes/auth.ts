import { Router } from 'express'
import { authenticate, getMe } from '../controllers/auth'

export const authRoutes = Router()
authRoutes.post('/auth/:action', authenticate)

authRoutes.get('/me', getMe)
