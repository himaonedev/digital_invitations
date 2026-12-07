import { relations } from 'drizzle-orm';
import { boolean, integer, pgTable, text, uuid } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid().defaultRandom().primaryKey(),
  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  admin: boolean().notNull().default(false),
});

export const usersRelations = relations(users, ({ many }) => ({
  invitations: many(invitations),
}));

export const templates = pgTable('templates', {
  id: uuid().defaultRandom().primaryKey(),
  name: text().notNull().unique(),
  layout: text().notNull(),
  accent: text().notNull(),
  active: boolean().notNull().default(true),
});

export const templatesRelations = relations(templates, ({ many }) => ({
  invitations: many(invitations),
}));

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
});

export const invitationsRelations = relations(invitations, ({ one, many }) => ({
  owner: one(users, {
    fields: [invitations.ownerId],
    references: [users.id],
  }),
  template: one(templates, {
    fields: [invitations.templateId],
    references: [templates.id],
  }),
  rsvps: many(rsvps),
}));

export const rsvps = pgTable('rsvps', {
  id: uuid().defaultRandom().primaryKey(),
  invitationId: uuid().notNull().references(() => invitations.id),
  name: text().notNull(),
  attending: boolean().notNull(),
  guests: integer().notNull(),
});

export const rsvpsRelations = relations(rsvps, ({ one }) => ({
  invitation: one(invitations, {
    fields: [rsvps.invitationId],
    references: [invitations.id],
  }),
}));
