import type { Request, Response, NextFunction } from 'express'
import { currentUser } from '../services/sessions'

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const user = await currentUser(req)
  if (!user) return res.status(401).json({ error: 'Silakan masuk dulu.' })
  res.locals.user = user
  next()
}
export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  if (!res.locals.user.admin) return res.status(403).json({ error: 'Akses superadmin diperlukan.' })
  next()
}
