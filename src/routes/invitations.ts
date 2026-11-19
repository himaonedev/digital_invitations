import { Router } from 'express'
import { listInvitations, createInvitation, updateInvitation, publishInvitation, previewInvitation, listRsvps } from '../controllers/invitations'
import { requireUser } from '../middleware/auth'

export const invitationsRoutes = Router()
invitationsRoutes.get('/invitations', requireUser, listInvitations)
invitationsRoutes.post('/invitations', requireUser, createInvitation)
invitationsRoutes.patch('/invitations/:id', requireUser, updateInvitation)
invitationsRoutes.post('/invitations/:id/publish', requireUser, publishInvitation)
invitationsRoutes.get('/invitations/:id/preview', requireUser, previewInvitation)
invitationsRoutes.get('/invitations/:id/rsvps', requireUser, listRsvps)
