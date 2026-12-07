import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../db';
import { invitations, rsvps, templates } from '../../db/schema';
import { HttpError } from '../../lib/httpError';
import { uuidSchema } from '../../lib/validation';
import { TemplateService } from '../templates/template.service';
import { invitationSchema, type InvitationInput } from './invitation.schema';

function ownedInvitationScope(id: string, ownerId: string) {
  return and(eq(invitations.id, id), eq(invitations.ownerId, ownerId));
}

export class InvitationService {
  static async listInvitations(ownerId: string) {
    return await db.select().from(invitations).where(eq(invitations.ownerId, ownerId));
  }

  static async createInvitation(ownerId: string, inputData: unknown) {
    const input: InvitationInput = invitationSchema.parse(inputData);
    const available = await TemplateService.findActiveTemplate(input.templateId);
    if (!available) {
      throw new HttpError(400, 'Template tidak tersedia.');
    }

    const [row] = await db.insert(invitations)
      .values({ ...input, ownerId })
      .returning();

    return row;
  }

  static async updateInvitation(id: unknown, ownerId: string, inputData: unknown) {
    const invitationId = uuidSchema.parse(id);
    const input: InvitationInput = invitationSchema.parse(inputData);
    const scope = ownedInvitationScope(invitationId, ownerId);

    const [existing] = await db.select().from(invitations).where(scope);
    if (!existing) {
      throw new HttpError(404, 'Undangan tidak ditemukan.');
    }

    if (existing.published && input.slug !== existing.slug) {
      throw new HttpError(409, 'Alamat sudah dikunci.');
    }

    if (input.templateId !== existing.templateId) {
      const available = await TemplateService.findActiveTemplate(input.templateId);
      if (!available) {
        throw new HttpError(400, 'Template tidak tersedia.');
      }
    }

    if (existing.published && (!input.date || !input.location)) {
      throw new HttpError(400, 'Isi tanggal dan lokasi acara.');
    }

    const [row] = await db.update(invitations)
      .set(input)
      .where(and(scope, eq(invitations.published, existing.published)))
      .returning();

    if (!row) {
      throw new HttpError(409, 'Status berubah. Muat ulang undangan.');
    }

    return row;
  }

  static async publishInvitation(id: unknown, ownerId: string) {
    const invitationId = uuidSchema.parse(id);
    const scope = ownedInvitationScope(invitationId, ownerId);

    const [row] = await db.update(invitations)
      .set({ published: true })
      .where(and(scope, sql`${invitations.date} <> '' AND ${invitations.location} <> ''`))
      .returning();

    if (!row) {
      throw new HttpError(400, 'Simpan tanggal dan lokasi acara sebelum publikasi.');
    }

    return row;
  }

  static async previewInvitation(id: unknown, ownerId: string) {
    const invitationId = uuidSchema.parse(id);
    const [row] = await db.select()
      .from(invitations)
      .innerJoin(templates, eq(templates.id, invitations.templateId))
      .where(ownedInvitationScope(invitationId, ownerId));

    if (!row) {
      throw new HttpError(404, 'Undangan tidak ditemukan.');
    }

    return row;
  }

  static async listRsvps(id: unknown, ownerId: string) {
    const invitationId = uuidSchema.parse(id);
    return await db.select({
      id: rsvps.id,
      name: rsvps.name,
      attending: rsvps.attending,
      guests: rsvps.guests,
    })
      .from(rsvps)
      .innerJoin(invitations, eq(invitations.id, rsvps.invitationId))
      .where(ownedInvitationScope(invitationId, ownerId));
  }
}
