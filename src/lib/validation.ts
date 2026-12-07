import { z } from 'zod';

export const uuidSchema = z.uuid();

export const slugSchema = z.string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .min(3)
  .max(50)
  .refine(
    (value) => !['www', 'api', 'admin', 'app', 'dashboard', 'mail', 'assets'].includes(value),
    'Alamat ini dicadangkan',
  );
