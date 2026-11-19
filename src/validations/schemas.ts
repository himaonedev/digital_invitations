import { z } from 'zod'

export const account = z.object({ email: z.email().max(254).transform(email => email.toLowerCase()), password: z.string().min(8).max(128) })
export const uuid = z.uuid()
export const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).min(3).max(50)
  .refine(value => !['www', 'api', 'admin', 'app', 'dashboard', 'mail', 'assets'].includes(value), 'Alamat ini dicadangkan')
const url = z.union([z.literal(''), z.url({ protocol: /^https?$/ }).max(2048)])
export const invitation = z.object({
  slug, templateId: uuid, names: z.string().trim().min(1).max(120), photo: url,
  date: z.iso.date().or(z.literal('')), location: z.string().trim().max(300), maps: url,
  story: z.string().trim().max(3000),
})
export const template = z.object({
  name: z.string().trim().min(2).max(80), layout: z.enum(['garden', 'classic']),
  accent: z.string().regex(/^#[0-9a-f]{6}$/i), active: z.boolean(),
})
export const guest = z.object({ name: z.string().trim().min(1).max(100), attending: z.boolean(), guests: z.number().int().min(1).max(10) })
