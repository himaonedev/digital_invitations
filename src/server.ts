import express, { Router } from 'express';
import cookieParser from 'cookie-parser';
import { sql } from 'drizzle-orm';
import { apiPort, appDomain } from './config/env';
import { db } from './db';
import { redis } from './lib/redis';
import { handleError } from './middleware/error';
import { checkOrigin } from './middleware/origin';
import { authRoutes } from './modules/auth/auth.routes';
import { invitationRoutes } from './modules/invitations/invitation.routes';
import { publicRoutes } from './modules/public/public.routes';
import { templateRoutes } from './modules/templates/template.routes';
import { seedDefaults } from './scripts/seed';

export const app = express();

// Global Middlewares
app.disable('x-powered-by');
app.use(express.json({ limit: '24kb' }));
app.use(cookieParser());

// API Router
const apiRouter = Router();
apiRouter.use(checkOrigin);
apiRouter.get('/health', (_req, res) => res.json({ ok: true }));
apiRouter.get('/config', (_req, res) => res.json({ domain: appDomain }));
apiRouter.use(authRoutes);
apiRouter.use(templateRoutes);
apiRouter.use(invitationRoutes);
apiRouter.use(publicRoutes);

// Mount Modules
app.use('/api', apiRouter);

// Global Error Handler
app.use(handleError);

// Start the server
if (import.meta.main) {
  await redis.connect();
  await db.execute(sql`select 1`);
  await seedDefaults();

  app.listen(apiPort, '127.0.0.1', () => {
    console.log(`Express API siap di port ${apiPort}`);
  });
}
