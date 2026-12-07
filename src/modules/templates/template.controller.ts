import type { Request, Response } from 'express';
import { handleControllerError } from '../../lib/httpError';
import { TemplateService } from './template.service';

export const templateController = {
  listActiveTemplates: async (_req: Request, res: Response) => {
    try {
      const rows = await TemplateService.listActiveTemplates();
      res.json(rows);
    } catch (error) {
      handleControllerError(res, error);
    }
  },

  listAllTemplates: async (_req: Request, res: Response) => {
    try {
      const rows = await TemplateService.listAllTemplates();
      res.json(rows);
    } catch (error) {
      handleControllerError(res, error);
    }
  },

  createTemplate: async (req: Request, res: Response) => {
    try {
      const row = await TemplateService.createTemplate(req.body);
      res.status(201).json(row);
    } catch (error) {
      handleControllerError(res, error);
    }
  },

  updateTemplate: async (req: Request, res: Response) => {
    try {
      const row = await TemplateService.updateTemplate(req.params.id, req.body);
      res.json(row);
    } catch (error) {
      handleControllerError(res, error);
    }
  },
};
