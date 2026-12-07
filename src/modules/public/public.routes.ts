import { Router } from 'express';
import { publicController } from './public.controller';

const router = Router();

router.get('/public/:slug', publicController.showInvitation);
router.post('/public/:slug/rsvps', publicController.createRsvp);

export { router as publicRoutes };
