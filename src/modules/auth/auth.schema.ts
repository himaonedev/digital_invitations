import { z } from 'zod';

export const authActionSchema = z.enum(['register', 'login', 'logout']);

export const accountSchema = z.object({
  email: z.email().max(254).transform((email) => email.toLowerCase()),
  password: z.string().min(8).max(128),
});

export type AccountInput = z.infer<typeof accountSchema>;
export type AuthAction = z.infer<typeof authActionSchema>;
