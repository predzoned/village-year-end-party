import { z } from "zod";

const MAX_NAME_LENGTH = 80;
const MAX_ADDRESS_PART_LENGTH = 12;
const MAX_PHOTO_DATA_URL_LENGTH = 1_500_000;

export const familyNumberSchema = z.number().int().min(1);

export const giftSchema = z.enum(["not-recorded", "brought", "none"]);
export type Gift = z.infer<typeof giftSchema>;

export const photoDecisionSchema = z.enum(["agreed", "declined"]);
export type PhotoDecision = z.infer<typeof photoDecisionSchema>;

export const familyDtoSchema = z.object({
  number: familyNumberSchema,
  name: z.string().min(1),
  block: z.string().min(1),
  lot: z.string().min(1),
  gift: giftSchema,
  photo: z.enum(["missing", "taken", "declined"]),
  photoUrl: z.string().nullable(),
  // A family that declined the photo appears in the draws by number and name only (BR-ATT-8).
  isShownByNameOnly: z.boolean(),
});
export type FamilyDto = z.infer<typeof familyDtoSchema>;

export const attendanceDtoSchema = z.object({
  families: z.array(familyDtoSchema),
  checkedInCount: z.number(),
  giftCount: z.number(),
  missingPhotoCount: z.number(),
  unrecordedGiftCount: z.number(),
  areGiftsClosed: z.boolean(),
  areRemovalsClosed: z.boolean(),
});
export type AttendanceDto = z.infer<typeof attendanceDtoSchema>;

export const familyDetailsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter the family name.")
    .max(MAX_NAME_LENGTH, "Use a shorter family name."),
  block: z
    .string()
    .trim()
    .min(1, "Enter the block.")
    .max(MAX_ADDRESS_PART_LENGTH, "Use a shorter block."),
  lot: z
    .string()
    .trim()
    .min(1, "Enter the lot.")
    .max(MAX_ADDRESS_PART_LENGTH, "Use a shorter lot."),
});
export type FamilyDetails = z.infer<typeof familyDetailsSchema>;

export const checkInInputSchema = familyDetailsSchema.extend({
  isSharedAddressConfirmed: z.boolean(),
});
export type CheckInInput = z.infer<typeof checkInInputSchema>;

// The pass lets the check-in screen finish the family it just checked in without the staff PIN.
// Leave it out in the staff area.
const familyEditSchema = z.object({
  number: familyNumberSchema,
  pass: z.uuid().optional(),
});
export const finishCheckInInputSchema = z.object({
  number: familyNumberSchema,
  pass: z.uuid(),
});
export type FinishCheckInInput = z.infer<typeof finishCheckInInputSchema>;

export const recordPhotoDecisionInputSchema = familyEditSchema.extend({
  decision: photoDecisionSchema,
});
export type RecordPhotoDecisionInput = z.infer<
  typeof recordPhotoDecisionInputSchema
>;

export const savePhotoInputSchema = familyEditSchema.extend({
  jpegDataUrl: z
    .string()
    .max(MAX_PHOTO_DATA_URL_LENGTH)
    .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/),
});
export type SavePhotoInput = z.infer<typeof savePhotoInputSchema>;

export const recordGiftInputSchema = familyEditSchema.extend({
  gift: giftSchema.exclude(["not-recorded"]),
});
export type RecordGiftInput = z.infer<typeof recordGiftInputSchema>;

export const correctDetailsInputSchema = familyDetailsSchema.extend({
  number: familyNumberSchema,
});
export type CorrectDetailsInput = z.infer<typeof correctDetailsInputSchema>;

export type AttendanceRefusal =
  | "family-not-found"
  | "not-allowed"
  | "photo-not-agreed"
  | "not-a-jpeg"
  | "gifts-closed"
  | "removals-closed";

export type FamilyResult =
  | { ok: true; family: FamilyDto }
  | { ok: false; error: AttendanceRefusal };

export type RemoveFamilyResult =
  | { ok: true }
  | { ok: false; error: AttendanceRefusal };

export type SameAddressFamily = Pick<FamilyDto, "number" | "name">;

export type CheckInResult =
  | { ok: true; family: FamilyDto; pass: string }
  | {
      ok: false;
      error: "address-already-checked-in";
      families: SameAddressFamily[];
    };
