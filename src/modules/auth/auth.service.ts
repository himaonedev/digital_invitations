import { randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { appDomain } from '../../config/env';
import { db } from '../../db';
import { users } from '../../db/schema';
import { HttpError } from '../../lib/httpError';
import { redis } from '../../lib/redis';
import { rateLimit } from '../../middleware/rateLimiter';
import { accountSchema, type AccountInput } from './auth.schema';

const SESSION_SECONDS = 60 * 60 * 24 * 7;
const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: appDomain !== 'localhost',
  path: '/',
};

export class AuthService {
  static async currentUser(req: Request) {
    const token = req.cookies.session;
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
      return null;
    }

    const id = await redis.get('session:' + token);
    if (!id) {
      return null;
    }

    const [user] = await db.select({
      id: users.id,
      email: users.email,
      admin: users.admin,
    }).from(users).where(eq(users.id, id));

    return user || null;
  }

  static async startSession(req: Request, res: Response, userId: string) {
    await AuthService.deleteSession(req);
    const token = randomBytes(32).toString('hex');
    await redis.set('session:' + token, userId, { EX: SESSION_SECONDS });
    res.cookie('session', token, { ...SESSION_COOKIE_OPTIONS, maxAge: SESSION_SECONDS * 1000 });
  }

  static async endSession(req: Request, res: Response) {
    await AuthService.deleteSession(req);
    res.clearCookie('session', SESSION_COOKIE_OPTIONS);
  }

  private static async deleteSession(req: Request) {
    const token = req.cookies.session;
    if (typeof token === 'string' && /^[a-f0-9]{64}$/.test(token)) {
      await redis.del('session:' + token);
    }
  }

  static async register(inputData: unknown): Promise<string> {
    const input: AccountInput = accountSchema.parse(inputData);
    if (!(await rateLimit('auth:' + input.email, 10, 60))) {
      throw new HttpError(429, 'Coba lagi sebentar.');
    }

    const passwordHash = await Bun.password.hash(input.password);
    const [user] = await db.insert(users)
      .values({ email: input.email, passwordHash })
      .returning({ id: users.id });

    return user.id;
  }

  static async login(inputData: unknown): Promise<string> {
    const input: AccountInput = accountSchema.parse(inputData);
    if (!(await rateLimit('auth:' + input.email, 10, 60))) {
      throw new HttpError(429, 'Coba lagi sebentar.');
    }

    const [user] = await db.select({
      id: users.id,
      passwordHash: users.passwordHash,
    }).from(users).where(eq(users.email, input.email));

    if (!user || !(await Bun.password.verify(input.password, user.passwordHash))) {
      throw new HttpError(401, 'Email atau kata sandi salah.');
    }

    return user.id;
  }
}
