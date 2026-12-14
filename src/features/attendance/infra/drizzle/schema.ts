import "server-only";
import {
  customType,
  integer,
  pgTable,
  smallint,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { Gift, PhotoDecision } from "../../contracts/family-dto";

// Mirrors supabase/migrations/. The migrations are the source of truth, constraints included.

const bytea = customType<{ data: Uint8Array; driverData: Uint8Array }>({
  dataType: () => "bytea",
});

export const attendanceRegisterTable = pgTable("attendance_register", {
  id: smallint("id").primaryKey(),
  lastNumber: integer("last_number").notNull(),
  giftsClosedAt: timestamp("gifts_closed_at", { withTimezone: true }),
  removalsClosedAt: timestamp("removals_closed_at", { withTimezone: true }),
});

export const familiesTable = pgTable("families", {
  number: integer("number").primaryKey(),
  name: text("name").notNull(),
  block: text("block").notNull(),
  lot: text("lot").notNull(),
  checkedInAt: timestamp("checked_in_at", { withTimezone: true }).notNull(),
  gift: text("gift").$type<Gift>().notNull(),
  photoDecision: text("photo_decision").$type<PhotoDecision>(),
  photoDecidedAt: timestamp("photo_decided_at", { withTimezone: true }),
  photoTakenAt: timestamp("photo_taken_at", { withTimezone: true }),
  checkInPass: text("check_in_pass"),
});

export const familyPhotosTable = pgTable("family_photos", {
  familyNumber: integer("family_number").primaryKey(),
  jpeg: bytea("jpeg").notNull(),
});
