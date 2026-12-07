import { z } from 'zod';

export const guestRsvpSchema = z.object({
  name: z.string().trim().min(1).max(100),
  attending: z.boolean(),
  guests: z.number().int().min(1).max(10),
});

export type GuestRsvpInput = z.infer<typeof guestRsvpSchema>;
