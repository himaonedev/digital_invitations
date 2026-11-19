import { sql } from 'drizzle-orm'
import { app } from './app'
import { apiPort } from './config/env'
import { db } from './database/postgres'
import { redis } from './database/redis'
import { seedDefaults } from './database/seed'

await redis.connect()
await db.execute(sql`select 1`)
await seedDefaults()

app.listen(apiPort, '127.0.0.1', () => console.log('Express API siap di port ' + apiPort))
