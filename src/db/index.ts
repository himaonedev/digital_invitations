import { drizzle } from 'drizzle-orm/node-postgres';
import { getDatabaseUrl } from '../config/env';
import * as schema from './schema';

export const db = drizzle(getDatabaseUrl(), { schema });
