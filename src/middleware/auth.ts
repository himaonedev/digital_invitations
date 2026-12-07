import type { Request, Response, NextFunction } from 'express';
import { AuthService } from '../modules/auth/auth.service';

export async function requireUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  const user = await AuthService.currentUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan masuk dulu.' });
    return;
  }
  res.locals.user = user;
  next();
}

export function requireAdmin(_req: Request, res: Response, next: NextFunction): void {
  if (!res.locals.user?.admin) {
    res.status(403).json({ error: 'Akses superadmin diperlukan.' });
    return;
  }
  next();
}
