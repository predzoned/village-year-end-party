import "server-only";
import { integer, pgTable, timestamp } from "drizzle-orm/pg-core";

// Mirrors supabase/migrations/. The migrations are the source of truth, constraints included.

export const giftHandoutsTable = pgTable("gift_handouts", {
  receiverNumber: integer("receiver_number").primaryKey(),
  giftNumber: integer("gift_number").notNull(),
  drawnAt: timestamp("drawn_at", { withTimezone: true }).notNull(),
});
