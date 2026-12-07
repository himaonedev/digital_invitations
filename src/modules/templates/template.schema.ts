import { z } from 'zod';

export const templateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  layout: z.enum(['garden', 'classic']),
  accent: z.string().regex(/^#[0-9a-f]{6}$/i),
  active: z.boolean(),
});

export type TemplateInput = z.infer<typeof templateSchema>;
