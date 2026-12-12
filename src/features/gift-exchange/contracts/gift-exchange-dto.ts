import { z } from "zod";

export const exchangeFamilySchema = z.object({
  number: z.number().int().min(1),
  name: z.string().min(1),
  block: z.string().min(1),
  lot: z.string().min(1),
  photoUrl: z.string().nullable(),
  isShownByNameOnly: z.boolean(),
});
export type ExchangeFamily = z.infer<typeof exchangeFamilySchema>;

// `giver` brought the gift and its number is on it; `receiver` was called and takes it home (BR-GEX-1).
export const giftHandoutDtoSchema = z.object({
  receiver: exchangeFamilySchema,
  giver: exchangeFamilySchema,
  drawnAt: z.iso.datetime(),
});
export type GiftHandoutDto = z.infer<typeof giftHandoutDtoSchema>;

export const exchangeStarterDtoSchema = z.object({
  family: exchangeFamilySchema,
  drawnAt: z.iso.datetime(),
});
export type ExchangeStarterDto = z.infer<typeof exchangeStarterDtoSchema>;

export const giftExchangeDtoSchema = z.object({
  status: z.enum(["needs-gifts", "not-started", "in-progress", "finished"]),
  giftNumbers: z.array(z.number()),
  starter: exchangeStarterDtoSchema.nullable(),
  calledFamily: exchangeFamilySchema.nullable(),
  giftsInNextSpin: z.array(z.number()),
  handouts: z.array(giftHandoutDtoSchema),
});
export type GiftExchangeDto = z.infer<typeof giftExchangeDtoSchema>;

export const drawGiftInputSchema = z.object({
  receiverNumber: z.number().int().min(1),
});
export type DrawGiftInput = z.infer<typeof drawGiftInputSchema>;

export type GiftDrawRefusal =
  | "needs-two-gifts"
  | "no-starter-yet"
  | "exchange-finished"
  | "family-not-called";

export type DrawStarterResult =
  | { ok: true; starter: ExchangeStarterDto; numbersInSpin: number[] }
  | { ok: false; error: GiftDrawRefusal };

export type DrawGiftResult =
  | { ok: true; handout: GiftHandoutDto; giftsInSpin: number[] }
  | { ok: false; error: GiftDrawRefusal };
