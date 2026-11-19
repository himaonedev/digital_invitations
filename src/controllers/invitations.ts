import type { Request, Response } from 'express'
import { and, eq, sql } from 'drizzle-orm'
import { db } from '../database/postgres'
import { invitations, rsvps, templates } from '../database/schema'
import { invitation, uuid } from '../validations/schemas'
import { findActiveTemplate, ownedInvitation } from '../services/invitations'

export async function listInvitations(_req: Request, res: Response) {
  const rows = await db.select().from(invitations).where(eq(invitations.ownerId, res.locals.user.id))
  res.json(rows)
}

export async function createInvitation(req: Request, res: Response) {
  const input = invitation.parse(req.body)
  const available = await findActiveTemplate(input.templateId)
  if (!available) return res.status(400).json({ error: 'Template tidak tersedia.' })
  const [row] = await db.insert(invitations).values({ ...input, ownerId: res.locals.user.id }).returning()
  return res.status(201).json(row)
}

export async function updateInvitation(req: Request, res: Response) {
  const input = invitation.parse(req.body)
  const scope = ownedInvitation(uuid.parse(req.params.id), res.locals.user.id)
  const [existing] = await db.select().from(invitations).where(scope)
  if (!existing) return res.sendStatus(404)
  if (existing.published && input.slug !== existing.slug) return res.status(409).json({ error: 'Alamat sudah dikunci.' })
  if (input.templateId !== existing.templateId) {
    const available = await findActiveTemplate(input.templateId)
    if (!available) return res.status(400).json({ error: 'Template tidak tersedia.' })
  }
  if (existing.published && (!input.date || !input.location)) return res.status(400).json({ error: 'Isi tanggal dan lokasi acara.' })
  const [row] = await db.update(invitations).set(input)
    .where(and(scope, eq(invitations.published, existing.published))).returning()
  return row ? res.json(row) : res.status(409).json({ error: 'Status berubah. Muat ulang undangan.' })
}

export async function publishInvitation(req: Request, res: Response) {
  const scope = ownedInvitation(uuid.parse(req.params.id), res.locals.user.id)
  const [row] = await db.update(invitations).set({ published: true })
    .where(and(scope, sql`${invitations.date} <> '' AND ${invitations.location} <> ''`)).returning()
  return row ? res.json(row) : res.status(400).json({ error: 'Simpan tanggal dan lokasi acara sebelum publikasi.' })
}

export async function previewInvitation(req: Request, res: Response) {
  const [row] = await db.select().from(invitations).innerJoin(templates, eq(templates.id, invitations.templateId)).where(ownedInvitation(uuid.parse(req.params.id), res.locals.user.id))
  return row ? res.json(row) : res.sendStatus(404)
}

export async function listRsvps(req: Request, res: Response) {
  res.json(await db.select({ id: rsvps.id, name: rsvps.name, attending: rsvps.attending, guests: rsvps.guests })
    .from(rsvps).innerJoin(invitations, eq(invitations.id, rsvps.invitationId)).where(ownedInvitation(uuid.parse(req.params.id), res.locals.user.id)))
}
