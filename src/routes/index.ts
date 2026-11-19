import { Router } from 'express'
import { appDomain } from '../config/env'
import { checkOrigin } from '../middleware/origin'
import { authRoutes } from './auth'
import { invitationsRoutes } from './invitations'
import { templatesRoutes } from './templates'
import { publicRoutes } from './public'

export const apiRoutes = Router()
apiRoutes.use(checkOrigin)
apiRoutes.get('/health', (_req, res) => res.json({ ok: true }))
apiRoutes.get('/config', (_req, res) => res.json({ domain: appDomain }))
apiRoutes.use(authRoutes, templatesRoutes, invitationsRoutes, publicRoutes)
