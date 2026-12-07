import { and, eq } from 'drizzle-orm';
import { db } from '../../db';
import { templates } from '../../db/schema';
import { HttpError } from '../../lib/httpError';
import { uuidSchema } from '../../lib/validation';
import { templateSchema, type TemplateInput } from './template.schema';

export class TemplateService {
  static async listActiveTemplates() {
    return await db.select().from(templates).where(eq(templates.active, true));
  }

  static async listAllTemplates() {
    return await db.select().from(templates);
  }

  static async findActiveTemplate(id: string) {
    const [row] = await db.select()
      .from(templates)
      .where(and(eq(templates.id, id), eq(templates.active, true)));
    return row;
  }

  static async createTemplate(inputData: unknown) {
    const input: TemplateInput = templateSchema.parse(inputData);
    const [row] = await db.insert(templates).values(input).returning();
    return row;
  }

  static async updateTemplate(id: unknown, inputData: unknown) {
    const templateId = uuidSchema.parse(id);
    const input: TemplateInput = templateSchema.parse(inputData);

    const [row] = await db.update(templates)
      .set(input)
      .where(eq(templates.id, templateId))
      .returning();

    if (!row) {
      throw new HttpError(404, 'Template tidak ditemukan.');
    }

    return row;
  }
}
