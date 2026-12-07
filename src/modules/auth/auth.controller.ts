import type { Request, Response } from 'express';
import { handleControllerError } from '../../lib/httpError';
import { authActionSchema } from './auth.schema';
import { AuthService } from './auth.service';

export const authController = {
  getMe: async (req: Request, res: Response) => {
    try {
      const user = await AuthService.currentUser(req);
      res.json(user);
    } catch (error) {
      handleControllerError(res, error);
    }
  },

  authenticate: async (req: Request, res: Response) => {
    try {
      const action = authActionSchema.parse(req.params.action);
      if (!req.is('application/json')) {
        res.status(415).json({ error: 'Gunakan JSON.' });
        return;
      }

      if (action === 'logout') {
        await AuthService.endSession(req, res);
        res.json({ ok: true });
        return;
      }

      if (action === 'register') {
        const userId = await AuthService.register(req.body);
        await AuthService.startSession(req, res, userId);
        res.status(201).json({ ok: true });
        return;
      }

      const userId = await AuthService.login(req.body);
      await AuthService.startSession(req, res, userId);
      res.json({ ok: true });
    } catch (error) {
      handleControllerError(res, error);
    }
  },
};
