import { Router } from 'express';
import { authController } from './auth.controller';

const router = Router();

router.post('/auth/:action', authController.authenticate);
router.get('/me', authController.getMe);

export { router as authRoutes };
