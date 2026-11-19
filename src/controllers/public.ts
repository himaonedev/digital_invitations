import type { Request, Response } from 'express'
import { eq } from 'drizzle-orm'
import { db } from '../database/postgres'
import { invitations, rsvps, templates } from '../database/schema'
import { guest, slug } from '../validations/schemas'
import { publishedInvitation } from '../services/invitations'
import { rateLimit } from '../services/rate-limit'

export async function showInvitation(req: Request, res: Response) {
  const [row] = await db.select({
    invitations: { slug: invitations.slug, names: invitations.names, date: invitations.date,
      location: invitations.location, maps: invitations.maps, photo: invitations.photo, story: invitations.story },
    templates: { layout: templates.layout, accent: templates.accent },
  }).from(invitations).innerJoin(templates, eq(templates.id, invitations.templateId)).where(publishedInvitation(slug.parse(req.params.slug)))
  return row ? res.json(row) : res.sendStatus(404)
}

export async function createRsvp(req: Request, res: Response) {
  const input = guest.parse(req.body)
  const [row] = await db.select({ id: invitations.id }).from(invitations).where(publishedInvitation(slug.parse(req.params.slug)))
  if (!row) return res.sendStatus(404)
  const key = 'rsvp:' + row.id + ':' + input.name.toLowerCase()
  if (!(await rateLimit(key, 3, 60))) return res.status(429).json({ error: 'Coba lagi sebentar.' })
  await db.insert(rsvps).values({ ...input, invitationId: row.id, guests: input.attending ? input.guests : 0 })
  return res.status(201).json({ ok: true })
}
