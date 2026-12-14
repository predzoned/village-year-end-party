"use server";

import "server-only";
import { assertStaffAreaIsUnlocked } from "@/features/staff-access";
import {
  type CheckInInput,
  type CheckInResult,
  type CorrectDetailsInput,
  checkInInputSchema,
  correctDetailsInputSchema,
  type FamilyResult,
  type FinishCheckInInput,
  familyNumberSchema,
  finishCheckInInputSchema,
  type RecordGiftInput,
  type RecordPhotoDecisionInput,
  type RemoveFamilyResult,
  recordGiftInputSchema,
  recordPhotoDecisionInputSchema,
  type SavePhotoInput,
  savePhotoInputSchema,
} from "./contracts/family-dto";
import {
  checkInFamily,
  correctFamilyDetails,
  finishCheckIn,
  recordGift,
  recordPhotoDecision,
  removeFamily,
  saveFamilyPhoto,
} from "./server";

// Server Actions are public POST endpoints: parse every argument, check the caller, then delegate to server.ts.

async function assertPassOrStaff(pass: string | undefined): Promise<void> {
  if (!pass) await assertStaffAreaIsUnlocked();
}

export async function checkInFamilyAction(
  input: CheckInInput,
): Promise<CheckInResult> {
  return checkInFamily(checkInInputSchema.parse(input));
}

export async function finishCheckInAction(
  input: FinishCheckInInput,
): Promise<FamilyResult> {
  return finishCheckIn(finishCheckInInputSchema.parse(input));
}

export async function recordPhotoDecisionAction(
  input: RecordPhotoDecisionInput,
): Promise<FamilyResult> {
  const photoDecision = recordPhotoDecisionInputSchema.parse(input);
  await assertPassOrStaff(photoDecision.pass);
  return recordPhotoDecision(photoDecision);
}

export async function saveFamilyPhotoAction(
  input: SavePhotoInput,
): Promise<FamilyResult> {
  const photo = savePhotoInputSchema.parse(input);
  await assertPassOrStaff(photo.pass);
  return saveFamilyPhoto(photo);
}

export async function recordGiftAction(
  input: RecordGiftInput,
): Promise<FamilyResult> {
  const gift = recordGiftInputSchema.parse(input);
  await assertPassOrStaff(gift.pass);
  return recordGift(gift);
}

export async function correctFamilyDetailsAction(
  input: CorrectDetailsInput,
): Promise<FamilyResult> {
  const details = correctDetailsInputSchema.parse(input);
  await assertStaffAreaIsUnlocked();
  return correctFamilyDetails(details);
}

export async function removeFamilyAction(
  number: number,
): Promise<RemoveFamilyResult> {
  const familyNumber = familyNumberSchema.parse(number);
  await assertStaffAreaIsUnlocked();
  return removeFamily(familyNumber);
}
