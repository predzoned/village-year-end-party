import "server-only";
import { currentDatabase, runExclusively } from "@/kernel/server/db/session";
import { AttendanceService } from "./application/AttendanceService";
import {
  type AttendanceDto,
  attendanceDtoSchema,
  type CheckInInput,
  type CheckInResult,
  type CorrectDetailsInput,
  type FamilyDto,
  type FamilyResult,
  type FinishCheckInInput,
  familyDtoSchema,
  type RecordGiftInput,
  type RecordPhotoDecisionInput,
  type RemoveFamilyResult,
  type SavePhotoInput,
} from "./contracts/family-dto";
import {
  AddressAlreadyCheckedInError,
  AttendanceRefusedError,
} from "./domain/errors";
import type { Family } from "./domain/Family";
import type { FamilyEditor } from "./domain/FamilyEditor";
import { CryptoCheckInPassGenerator } from "./infra/crypto/CryptoCheckInPassGenerator";
import { DrizzleAttendanceRegisterRepository } from "./infra/drizzle/DrizzleAttendanceRegisterRepository";
import { DrizzleFamilyPhotoStore } from "./infra/drizzle/DrizzleFamilyPhotoStore";
import { DrizzleFamilyRepository } from "./infra/drizzle/DrizzleFamilyRepository";

const service = new AttendanceService({
  families: new DrizzleFamilyRepository(currentDatabase),
  photos: new DrizzleFamilyPhotoStore(currentDatabase),
  registers: new DrizzleAttendanceRegisterRepository(currentDatabase),
  passes: new CryptoCheckInPassGenerator(),
  now: () => new Date(),
});

// The time in the address changes with every new photo, so the browser never shows a replaced one.
function photoUrlOf(family: Family): string | null {
  return family.photoTakenAt
    ? `/api/photos/${family.number}?taken=${family.photoTakenAt.getTime()}`
    : null;
}

function toFamilyDto(family: Family): FamilyDto {
  return familyDtoSchema.parse({
    number: family.number,
    name: family.name,
    block: family.address.block,
    lot: family.address.lot,
    gift: family.gift,
    photo: family.photoStatus,
    photoUrl: photoUrlOf(family),
    isShownByNameOnly: family.photoStatus === "declined",
  });
}

// Without a pass, the action has already checked the staff PIN.
function editorFrom(pass: string | undefined): FamilyEditor {
  return pass ? { kind: "check-in", pass } : { kind: "staff" };
}

async function toFamilyResult(
  change: () => Promise<Family>,
): Promise<FamilyResult> {
  try {
    return { ok: true, family: toFamilyDto(await runExclusively(change)) };
  } catch (error) {
    if (error instanceof AttendanceRefusedError) {
      return { ok: false, error: error.refusal };
    }
    throw error;
  }
}

export async function getAttendance(searchText = ""): Promise<AttendanceDto> {
  const [families, register] = await Promise.all([
    service.listFamilies(),
    service.loadRegister(),
  ]);
  return attendanceDtoSchema.parse({
    families: families
      .filter((family) => family.matches(searchText))
      .map(toFamilyDto),
    checkedInCount: families.length,
    giftCount: families.filter((family) => family.gift === "brought").length,
    missingPhotoCount: families.filter(
      (family) => family.photoStatus === "missing",
    ).length,
    unrecordedGiftCount: families.filter(
      (family) => family.gift === "not-recorded",
    ).length,
    areGiftsClosed: register.giftsClosedAt !== null,
    areRemovalsClosed: register.removalsClosedAt !== null,
  });
}

export async function listFamilies(): Promise<FamilyDto[]> {
  return (await service.listFamilies()).map(toFamilyDto);
}

export async function getFamily(number: number): Promise<FamilyDto | null> {
  const family = await service.findFamily(number);
  return family ? toFamilyDto(family) : null;
}

export function getFamilyPhoto(number: number): Promise<Uint8Array | null> {
  return service.findPhoto(number);
}

export async function checkInFamily(
  input: CheckInInput,
): Promise<CheckInResult> {
  try {
    const { family, pass } = await runExclusively(() => service.checkIn(input));
    return { ok: true, family: toFamilyDto(family), pass };
  } catch (error) {
    if (error instanceof AddressAlreadyCheckedInError) {
      return {
        ok: false,
        error: "address-already-checked-in",
        families: error.families.map(({ number, name }) => ({ number, name })),
      };
    }
    throw error;
  }
}

export function finishCheckIn(
  input: FinishCheckInInput,
): Promise<FamilyResult> {
  return toFamilyResult(() => service.finishCheckIn(input.number, input.pass));
}

export function correctFamilyDetails(
  input: CorrectDetailsInput,
): Promise<FamilyResult> {
  return toFamilyResult(() => service.correctDetails(input));
}

export function recordPhotoDecision(
  input: RecordPhotoDecisionInput,
): Promise<FamilyResult> {
  return toFamilyResult(() =>
    service.recordPhotoDecision(
      input.number,
      input.decision,
      editorFrom(input.pass),
    ),
  );
}

export function saveFamilyPhoto(input: SavePhotoInput): Promise<FamilyResult> {
  const base64 = input.jpegDataUrl.slice(input.jpegDataUrl.indexOf(",") + 1);
  return toFamilyResult(() =>
    service.savePhoto(
      input.number,
      Buffer.from(base64, "base64"),
      editorFrom(input.pass),
    ),
  );
}

export function recordGift(input: RecordGiftInput): Promise<FamilyResult> {
  return toFamilyResult(() =>
    service.recordGift(input.number, input.gift, editorFrom(input.pass)),
  );
}

export async function removeFamily(
  number: number,
): Promise<RemoveFamilyResult> {
  try {
    await runExclusively(() => service.removeFamily(number));
    return { ok: true };
  } catch (error) {
    if (error instanceof AttendanceRefusedError) {
      return { ok: false, error: error.refusal };
    }
    throw error;
  }
}

export function closeGifts(): Promise<void> {
  return runExclusively(() => service.closeGifts());
}

export function closeRemovals(): Promise<void> {
  return runExclusively(() => service.closeRemovals());
}

export function clearAttendance(): Promise<void> {
  return runExclusively(() => service.clear());
}
