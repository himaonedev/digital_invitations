import type { Request, Response } from 'express';
import { handleControllerError } from '../../lib/httpError';
import { PublicService } from './public.service';

export const publicController = {
  showInvitation: async (req: Request, res: Response) => {
    try {
      const row = await PublicService.showInvitation(req.params.slug);
      res.json(row);
    } catch (error) {
      handleControllerError(res, error);
    }
  },

  createRsvp: async (req: Request, res: Response) => {
    try {
      await PublicService.createRsvp(req.params.slug, req.body);
      res.status(201).json({ ok: true });
    } catch (error) {
      handleControllerError(res, error);
    }
  },
};
