import type { AttendanceRefusal, FamilyDto } from "../contracts/family-dto";

type FamilyAddress = Pick<FamilyDto, "block" | "lot">;
type FamilyTitle = Pick<FamilyDto, "number" | "name"> & FamilyAddress;

export const CONNECTION_PROBLEM =
  "That was not saved. If the staff area was locked, enter the PIN again, then retry.";

export function addressLabel({ block, lot }: FamilyAddress): string {
  return `Block ${block} Lot ${lot}`;
}

export function shortAddressLabel({ block, lot }: FamilyAddress): string {
  return `B${block} L${lot}`;
}

export function familyTitle(family: FamilyTitle): string {
  return `#${family.number}. ${family.name}, ${addressLabel(family)}`;
}

const REFUSAL_MESSAGES: Record<AttendanceRefusal, string> = {
  "family-not-found": "This family is no longer on the list.",
  "not-allowed":
    "This check-in is already finished. Open the family from the attendance list instead.",
  "photo-not-agreed": "An adult of the family has to agree to the photo first.",
  "not-a-jpeg": "The photo could not be read. Take it again.",
  "gifts-closed":
    "The gift exchange has started, so gifts can no longer be recorded.",
  "removals-closed":
    "A draw has been made, so check-ins can be corrected but not removed.",
};

export function refusalMessage(refusal: AttendanceRefusal): string {
  return REFUSAL_MESSAGES[refusal];
}
