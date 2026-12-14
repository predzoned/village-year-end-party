"use server";

import "server-only";
import {
  forgetStaffSessionToken,
  readStaffSessionToken,
  writeStaffSessionToken,
} from "@/kernel/server/auth/staff-session-cookie";
import {
  type SetUpPinResult,
  staffPinSchema,
  type UnlockResult,
} from "./contracts/staff-access-dto";
import { lockStaffArea, setUpStaffPin, unlockStaffArea } from "./server";

export async function setUpStaffPinAction(
  pin: string,
): Promise<SetUpPinResult> {
  const result = await setUpStaffPin(staffPinSchema.parse(pin));
  if (!result.ok) return result;
  await writeStaffSessionToken(result.token);
  return { ok: true };
}

export async function unlockStaffAreaAction(
  pin: string,
): Promise<UnlockResult> {
  const result = await unlockStaffArea(staffPinSchema.parse(pin));
  if (!result.ok) return result;
  await writeStaffSessionToken(result.token);
  return { ok: true };
}

export async function lockStaffAreaAction(): Promise<void> {
  await lockStaffArea(await readStaffSessionToken());
  await forgetStaffSessionToken();
}
