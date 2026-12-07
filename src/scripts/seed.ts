import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { templates, users } from '../db/schema';

export async function seedDefaults() {
  await db.insert(templates).values([
    { name: 'Kebun Senja', layout: 'garden', accent: '#52644b' },
    { name: 'Surat Klasik', layout: 'classic', accent: '#855243' },
  ]).onConflictDoNothing();

  if (process.env.ADMIN_EMAIL || process.env.ADMIN_PASSWORD) {
    const credentials = z.object({
      email: z.email(),
      password: z.string().min(12).max(128),
    }).parse({
      email: process.env.ADMIN_EMAIL?.trim().toLowerCase(),
      password: process.env.ADMIN_PASSWORD,
    });

    const passwordHash = await Bun.password.hash(credentials.password);
    const [admin] = await db.insert(users).values({
      email: credentials.email,
      passwordHash,
      admin: true,
    }).onConflictDoNothing().returning({ id: users.id });

    if (!admin) {
      const [existing] = await db.select({ admin: users.admin })
        .from(users)
        .where(eq(users.email, credentials.email));

      if (!existing?.admin) {
        throw new Error('ADMIN_EMAIL sudah dipakai akun biasa');
      }
    }
  }
}

if (import.meta.main) {
  await seedDefaults();
  console.log('Seed selesai');
  process.exit(0);
}
