import type { Request, Response } from 'express'
import { eq } from 'drizzle-orm'
import { db } from '../database/postgres'
import { templates } from '../database/schema'
import { template, uuid } from '../validations/schemas'

export async function listActiveTemplates(_req: Request, res: Response) {
  res.json(await db.select().from(templates).where(eq(templates.active, true)))
}

export async function listAllTemplates(_req: Request, res: Response) {
  res.json(await db.select().from(templates))
}

export async function createTemplate(req: Request, res: Response) {
  const [row] = await db.insert(templates).values(template.parse(req.body)).returning()
  res.status(201).json(row)
}

export async function updateTemplate(req: Request, res: Response) {
  const [row] = await db.update(templates).set(template.parse(req.body)).where(eq(templates.id, uuid.parse(req.params.id))).returning()
  return row ? res.json(row) : res.sendStatus(404)
}
