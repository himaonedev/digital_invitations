import { z } from 'zod';
import { slugSchema, uuidSchema } from '../../lib/validation';

const urlSchema = z.union([z.literal(''), z.url({ protocol: /^https?$/ }).max(2048)]);

export const invitationSchema = z.object({
  slug: slugSchema,
  templateId: uuidSchema,
  names: z.string().trim().min(1).max(120),
  photo: urlSchema,
  date: z.iso.date().or(z.literal('')),
  location: z.string().trim().max(300),
  maps: urlSchema,
  story: z.string().trim().max(3000),
});

export type InvitationInput = z.infer<typeof invitationSchema>;
