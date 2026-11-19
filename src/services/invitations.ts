import { and, eq } from 'drizzle-orm'
import { db } from '../database/postgres'
import { invitations, templates } from '../database/schema'

export function ownedInvitation(id: string, ownerId: string) {
  return and(eq(invitations.id, id), eq(invitations.ownerId, ownerId))
}

export function publishedInvitation(slug: string) {
  return and(eq(invitations.slug, slug), eq(invitations.published, true))
}

export async function findActiveTemplate(id: string) {
  const [row] = await db.select().from(templates).where(and(eq(templates.id, id), eq(templates.active, true)))
  return row
}
