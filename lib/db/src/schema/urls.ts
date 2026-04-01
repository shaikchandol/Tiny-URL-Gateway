import { pgTable, text, integer, timestamp, boolean, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const urlsTable = pgTable("urls", {
  id: uuid("id").primaryKey().defaultRandom(),
  shortCode: text("short_code").notNull().unique(),
  longUrl: text("long_url").notNull(),
  customAlias: text("custom_alias"),
  clickCount: integer("click_count").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  isDeleted: boolean("is_deleted").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertUrlSchema = createInsertSchema(urlsTable).omit({
  id: true,
  clickCount: true,
  isDeleted: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUrl = z.infer<typeof insertUrlSchema>;
export type Url = typeof urlsTable.$inferSelect;

export const clickEventsTable = pgTable("click_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  urlId: uuid("url_id").notNull().references(() => urlsTable.id, { onDelete: "cascade" }),
  shortCode: text("short_code").notNull(),
  clickedAt: timestamp("clicked_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ClickEvent = typeof clickEventsTable.$inferSelect;
