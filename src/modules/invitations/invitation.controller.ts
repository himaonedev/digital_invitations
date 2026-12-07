import type { Request, Response } from 'express';
import { handleControllerError } from '../../lib/httpError';
import { InvitationService } from './invitation.service';

export const invitationController = {
  listInvitations: async (_req: Request, res: Response) => {
    try {
      const rows = await InvitationService.listInvitations(res.locals.user.id);
      res.json(rows);
    } catch (error) {
      handleControllerError(res, error);
    }
  },

  createInvitation: async (req: Request, res: Response) => {
    try {
      const row = await InvitationService.createInvitation(res.locals.user.id, req.body);
      res.status(201).json(row);
    } catch (error) {
      handleControllerError(res, error);
    }
  },

  updateInvitation: async (req: Request, res: Response) => {
    try {
      const row = await InvitationService.updateInvitation(req.params.id, res.locals.user.id, req.body);
      res.json(row);
    } catch (error) {
      handleControllerError(res, error);
    }
  },

  publishInvitation: async (req: Request, res: Response) => {
    try {
      const row = await InvitationService.publishInvitation(req.params.id, res.locals.user.id);
      res.json(row);
    } catch (error) {
      handleControllerError(res, error);
    }
  },

  previewInvitation: async (req: Request, res: Response) => {
    try {
      const row = await InvitationService.previewInvitation(req.params.id, res.locals.user.id);
      res.json(row);
    } catch (error) {
      handleControllerError(res, error);
    }
  },

  listRsvps: async (req: Request, res: Response) => {
    try {
      const rows = await InvitationService.listRsvps(req.params.id, res.locals.user.id);
      res.json(rows);
    } catch (error) {
      handleControllerError(res, error);
    }
  },
};
