import { eq } from 'drizzle-orm'
import { db } from '../database/postgres'
import { users } from '../database/schema'

export async function createAccount(email: string, password: string) {
  const passwordHash = await Bun.password.hash(password)
  const [user] = await db.insert(users).values({ email, passwordHash }).returning({ id: users.id })
  return user.id
}

export async function verifyCredentials(email: string, password: string) {
  const [user] = await db.select({ id: users.id, passwordHash: users.passwordHash })
    .from(users).where(eq(users.email, email))
  if (!user || !(await Bun.password.verify(password, user.passwordHash))) return null
  return user.id
}
