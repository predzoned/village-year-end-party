import { z } from "zod";

export const CONFIRMATION_WORD = "CLEAR";

export const clearPartyInputSchema = z.object({
  confirmation: z.literal(CONFIRMATION_WORD),
});
export type ClearPartyInput = z.infer<typeof clearPartyInputSchema>;
