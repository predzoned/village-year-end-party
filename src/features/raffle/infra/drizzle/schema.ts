import "server-only";
import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Mirrors supabase/migrations/. The migrations are the source of truth, constraints included.

export const rafflePrizesTable = pgTable("raffle_prizes", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  quantity: integer("quantity").notNull(),
  addedAt: timestamp("added_at", { withTimezone: true }).notNull(),
});

export const raffleDrawsTable = pgTable("raffle_draws", {
  id: uuid("id").primaryKey(),
  prizeId: uuid("prize_id"),
  prizeName: text("prize_name").notNull(),
  familyNumber: integer("family_number").notNull(),
  drawnAt: timestamp("drawn_at", { withTimezone: true }).notNull(),
  setAsideAt: timestamp("set_aside_at", { withTimezone: true }),
});
