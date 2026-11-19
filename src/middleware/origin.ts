import type { Request, Response, NextFunction } from 'express'
import { appDomain } from '../config/env'

export function checkOrigin(req: Request, res: Response, next: NextFunction) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const site = req.get('sec-fetch-site')
    const origin = req.get('origin')
    const dashboard = appDomain
    const fromDashboard = dashboard === 'localhost'
      ? origin === 'http://localhost:3000' || origin === 'http://127.0.0.1:3000'
      : origin === 'https://' + dashboard
    const publicRsvp = /^\/public\/[a-z0-9-]+\/rsvps$/.test(req.path)
    if (site === 'cross-site' || (!publicRsvp && (site === 'same-site' || (origin && !fromDashboard)))) {
      return res.status(403).json({ error: 'Asal permintaan tidak diizinkan.' })
    }
  }
  next()
}
