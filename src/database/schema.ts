import { boolean, integer, pgTable, text, uuid } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid().defaultRandom().primaryKey(),
  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  admin: boolean().notNull().default(false),
})

export const templates = pgTable('templates', {
  id: uuid().defaultRandom().primaryKey(),
  name: text().notNull().unique(),
  layout: text().notNull(),
  accent: text().notNull(),
  active: boolean().notNull().default(true),
})

export const invitations = pgTable('invitations', {
  id: uuid().defaultRandom().primaryKey(),
  ownerId: uuid().notNull().references(() => users.id),
  templateId: uuid().notNull().references(() => templates.id),
  slug: text().notNull().unique(),
  names: text().notNull(),
  photo: text().notNull(),
  date: text().notNull(),
  location: text().notNull(),
  maps: text().notNull(),
  story: text().notNull(),
  published: boolean().notNull().default(false),
})

export const rsvps = pgTable('rsvps', {
  id: uuid().defaultRandom().primaryKey(),
  invitationId: uuid().notNull().references(() => invitations.id),
  name: text().notNull(),
  attending: boolean().notNull(),
  guests: integer().notNull(),
})
