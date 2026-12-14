import "server-only";
import { readStaffSessionToken } from "@/kernel/server/auth/staff-session-cookie";
import { currentDatabase, runExclusively } from "@/kernel/server/db/session";
import { StaffAccessService } from "./application/StaffAccessService";
import type { StaffAccessStatus } from "./contracts/staff-access-dto";
import { CryptoSessionTokenGenerator } from "./infra/crypto/CryptoSessionTokenGenerator";
import { ScryptPinHasher } from "./infra/crypto/ScryptPinHasher";
import { DrizzleStaffPinRepository } from "./infra/drizzle/DrizzleStaffPinRepository";
import { DrizzleStaffSessionStore } from "./infra/drizzle/DrizzleStaffSessionStore";

const service = new StaffAccessService({
  pins: new DrizzleStaffPinRepository(currentDatabase),
  sessions: new DrizzleStaffSessionStore(currentDatabase),
  hasher: new ScryptPinHasher(),
  tokens: new CryptoSessionTokenGenerator(),
  now: () => new Date(),
});

export async function getStaffAccessStatus(): Promise<StaffAccessStatus> {
  return service.getStatus(await readStaffSessionToken());
}

export async function isStaffAreaUnlocked(): Promise<boolean> {
  return service.isUnlocked(await readStaffSessionToken());
}

export async function assertStaffAreaIsUnlocked(): Promise<void> {
  if (!(await isStaffAreaUnlocked())) {
    throw new Error("The staff area is locked.");
  }
}

export function setUpStaffPin(
  pin: string,
): ReturnType<StaffAccessService["setUpPin"]> {
  return runExclusively(() => service.setUpPin(pin));
}

export function unlockStaffArea(
  pin: string,
): ReturnType<StaffAccessService["unlock"]> {
  return runExclusively(() => service.unlock(pin));
}

export function lockStaffArea(token: string | null): Promise<void> {
  return service.lock(token);
}
