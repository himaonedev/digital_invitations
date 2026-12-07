import { Router } from 'express';
import { requireAdmin, requireUser } from '../../middleware/auth';
import { templateController } from './template.controller';

const router = Router();

router.get('/templates', requireUser, templateController.listActiveTemplates);
router.get('/admin/templates', requireUser, requireAdmin, templateController.listAllTemplates);
router.post('/admin/templates', requireUser, requireAdmin, templateController.createTemplate);
router.patch('/admin/templates/:id', requireUser, requireAdmin, templateController.updateTemplate);

export { router as templateRoutes };
