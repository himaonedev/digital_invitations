import { Router } from 'express';
import { requireUser } from '../../middleware/auth';
import { invitationController } from './invitation.controller';

const router = Router();

router.get('/invitations', requireUser, invitationController.listInvitations);
router.post('/invitations', requireUser, invitationController.createInvitation);
router.patch('/invitations/:id', requireUser, invitationController.updateInvitation);
router.post('/invitations/:id/publish', requireUser, invitationController.publishInvitation);
router.get('/invitations/:id/preview', requireUser, invitationController.previewInvitation);
router.get('/invitations/:id/rsvps', requireUser, invitationController.listRsvps);

export { router as invitationRoutes };
