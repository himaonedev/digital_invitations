import { drizzle } from 'drizzle-orm/node-postgres'
import { getDatabaseUrl } from '../config/env'

export const db = drizzle(getDatabaseUrl())
