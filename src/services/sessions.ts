import type { Request, Response } from 'express'
import { randomBytes } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { appDomain } from '../config/env'
import { db } from '../database/postgres'
import { redis } from '../database/redis'
import { users } from '../database/schema'

const sessionSeconds = 60 * 60 * 24 * 7
const cookie = { httpOnly: true, sameSite: 'lax' as const, secure: appDomain !== 'localhost', path: '/' }

export async function currentUser(req: Request) {
  const token = req.cookies.session
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return null
  const id = await redis.get('session:' + token)
  if (!id) return null
  const [user] = await db.select({ id: users.id, email: users.email, admin: users.admin }).from(users).where(eq(users.id, id))
  return user || null
}

export async function startSession(req: Request, res: Response, id: string) {
  await deleteSession(req)
  const token = randomBytes(32).toString('hex')
  await redis.set('session:' + token, id, { EX: sessionSeconds })
  res.cookie('session', token, { ...cookie, maxAge: sessionSeconds * 1000 })
}

async function deleteSession(req: Request) {
  const token = req.cookies.session
  if (typeof token === 'string' && /^[a-f0-9]{64}$/.test(token)) await redis.del('session:' + token)
}

export async function endSession(req: Request, res: Response) {
  await deleteSession(req)
  res.clearCookie('session', cookie)
}
