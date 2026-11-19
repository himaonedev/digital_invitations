import { Router } from 'express'
import { listActiveTemplates, listAllTemplates, createTemplate, updateTemplate } from '../controllers/templates'
import { requireUser, requireAdmin } from '../middleware/auth'

export const templatesRoutes = Router()
templatesRoutes.get('/templates', requireUser, listActiveTemplates)
templatesRoutes.get('/admin/templates', requireUser, requireAdmin, listAllTemplates)
templatesRoutes.post('/admin/templates', requireUser, requireAdmin, createTemplate)
templatesRoutes.patch('/admin/templates/:id', requireUser, requireAdmin, updateTemplate)
