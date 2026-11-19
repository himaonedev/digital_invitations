import { Router } from 'express'
import { showInvitation, createRsvp } from '../controllers/public'

export const publicRoutes = Router()
publicRoutes.get('/public/:slug', showInvitation)
publicRoutes.post('/public/:slug/rsvps', createRsvp)
