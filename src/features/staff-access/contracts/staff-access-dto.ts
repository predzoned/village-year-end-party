import { z } from "zod";

export const staffPinSchema = z
  .string()
  .regex(/^\d{4,8}$/, "Use 4 to 8 digits.");

export type StaffAccessStatus = "no-pin-yet" | "locked" | "unlocked";

export type SetUpPinResult =
  | { ok: true }
  | { ok: false; error: "pin-already-set" };

export type UnlockResult =
  | { ok: true }
  | { ok: false; error: "no-pin-yet" | "wrong-pin" | "too-many-tries" };
