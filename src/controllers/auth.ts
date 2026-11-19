import type { Request, Response } from 'express'
import { z } from 'zod'
import { createAccount, verifyCredentials } from '../services/accounts'
import { account } from '../validations/schemas'
import { currentUser, startSession, endSession } from '../services/sessions'
import { rateLimit } from '../services/rate-limit'

export async function getMe(req: Request, res: Response) {
  res.json(await currentUser(req))
}

export async function authenticate(req: Request, res: Response) {
  const action = z.enum(['register', 'login', 'logout']).parse(req.params.action)
  if (!req.is('application/json')) return res.status(415).json({ error: 'Gunakan JSON.' })
  if (action === 'logout') {
    await endSession(req, res)
    return res.json({ ok: true })
  }
  const input = account.parse(req.body)
  if (!(await rateLimit('auth:' + input.email, 10, 60))) return res.status(429).json({ error: 'Coba lagi sebentar.' })
  if (action === 'register') {
    const userId = await createAccount(input.email, input.password)
    await startSession(req, res, userId)
    return res.status(201).json({ ok: true })
  }
  const userId = await verifyCredentials(input.email, input.password)
  if (!userId) {
    return res.status(401).json({ error: 'Email atau kata sandi salah.' })
  }
  await startSession(req, res, userId)
  return res.json({ ok: true })
}
