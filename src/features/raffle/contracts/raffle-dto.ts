import { z } from "zod";

const MAX_PRIZE_NAME_LENGTH = 80;
const MAX_QUANTITY = 300;

export const raffleFamilySchema = z.object({
  number: z.number().int().min(1),
  name: z.string().min(1),
  block: z.string().min(1),
  lot: z.string().min(1),
  photoUrl: z.string().nullable(),
  isShownByNameOnly: z.boolean(),
});
export type RaffleFamily = z.infer<typeof raffleFamilySchema>;

export const prizeDtoSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  quantity: z.number().int().min(1),
  leftToDraw: z.number().int().min(0),
  hasWinner: z.boolean(),
});
export type PrizeDto = z.infer<typeof prizeDtoSchema>;

export const raffleDrawDtoSchema = z.object({
  id: z.uuid(),
  prizeId: z.uuid().nullable(),
  prizeName: z.string().min(1),
  family: raffleFamilySchema,
  drawnAt: z.iso.datetime(),
  isSetAside: z.boolean(),
});
export type RaffleDrawDto = z.infer<typeof raffleDrawDtoSchema>;

export const raffleDtoSchema = z.object({
  prizes: z.array(prizeDtoSchema),
  draws: z.array(raffleDrawDtoSchema),
  entriesInNextSpin: z.array(z.number()),
});
export type RaffleDto = z.infer<typeof raffleDtoSchema>;

export const addPrizeInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter the prize name.")
    .max(MAX_PRIZE_NAME_LENGTH, "Use a shorter prize name."),
  quantity: z.coerce
    .number("Enter how many there are.")
    .int("Use a whole number.")
    .min(1, "There must be at least 1.")
    .max(MAX_QUANTITY, `Use ${MAX_QUANTITY} or fewer.`),
});
export type AddPrizeInput = z.infer<typeof addPrizeInputSchema>;

export const prizeIdSchema = z.uuid();
const raffleDrawIdSchema = z.uuid();

// The screen makes one spinId per spin, so pressing twice sends the same id and makes one draw (BR-GEN-3).
export const drawWinnerInputSchema = z.object({
  prizeId: prizeIdSchema,
  spinId: raffleDrawIdSchema,
});
export type DrawWinnerInput = z.infer<typeof drawWinnerInputSchema>;

export const redrawWinnerInputSchema = z.object({
  drawId: raffleDrawIdSchema,
  spinId: raffleDrawIdSchema,
});
export type RedrawWinnerInput = z.infer<typeof redrawWinnerInputSchema>;

export type RaffleRefusal =
  | "prize-not-found"
  | "prize-has-winner"
  | "none-left-of-prize"
  | "no-entries-left"
  | "not-the-latest-draw"
  | "nobody-else-to-draw";

export type RaffleChangeResult =
  | { ok: true }
  | { ok: false; error: RaffleRefusal };

export type DrawWinnerResult =
  | { ok: true; draw: RaffleDrawDto; entriesInSpin: number[] }
  | { ok: false; error: RaffleRefusal };
