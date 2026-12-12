import "server-only";
import {
  integer,
  pgTable,
  smallint,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

// Mirrors supabase/migrations/. The migrations are the source of truth, constraints included.

export const staffPinTable = pgTable("staff_pin", {
  id: smallint("id").primaryKey(),
  pinHash: text("pin_hash").notNull(),
  failedAttempts: integer("failed_attempts").notNull(),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
});

export const staffSessionsTable = pgTable("staff_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
