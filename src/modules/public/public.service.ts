import { and, eq } from 'drizzle-orm';
import { db } from '../../db';
import { invitations, rsvps, templates } from '../../db/schema';
import { HttpError } from '../../lib/httpError';
import { slugSchema } from '../../lib/validation';
import { rateLimit } from '../../middleware/rateLimiter';
import { guestRsvpSchema, type GuestRsvpInput } from './public.schema';

function publishedInvitationScope(slug: string) {
  return and(eq(invitations.slug, slug), eq(invitations.published, true));
}

export class PublicService {
  static async showInvitation(rawSlug: unknown) {
    const slug = slugSchema.parse(rawSlug);
    const [row] = await db.select({
      invitations: {
        slug: invitations.slug,
        names: invitations.names,
        date: invitations.date,
        location: invitations.location,
        maps: invitations.maps,
        photo: invitations.photo,
        story: invitations.story,
      },
      templates: {
        layout: templates.layout,
        accent: templates.accent,
      },
    })
      .from(invitations)
      .innerJoin(templates, eq(templates.id, invitations.templateId))
      .where(publishedInvitationScope(slug));

    if (!row) {
      throw new HttpError(404, 'Undangan tidak ditemukan.');
    }

    return row;
  }

  static async createRsvp(rawSlug: unknown, inputData: unknown) {
    const slug = slugSchema.parse(rawSlug);
    const input: GuestRsvpInput = guestRsvpSchema.parse(inputData);

    const [row] = await db.select({ id: invitations.id })
      .from(invitations)
      .where(publishedInvitationScope(slug));

    if (!row) {
      throw new HttpError(404, 'Undangan tidak ditemukan.');
    }

    const key = 'rsvp:' + row.id + ':' + input.name.toLowerCase();
    if (!(await rateLimit(key, 3, 60))) {
      throw new HttpError(429, 'Coba lagi sebentar.');
    }

    await db.insert(rsvps).values({
      ...input,
      invitationId: row.id,
      guests: input.attending ? input.guests : 0,
    });
  }
}
