"use server";

import "server-only";
import { assertStaffAreaIsUnlocked } from "@/features/staff-access";
import {
  type DrawGiftInput,
  type DrawGiftResult,
  drawGiftInputSchema,
} from "./contracts/gift-exchange-dto";
import { drawGift } from "./server";

export async function drawGiftAction(
  input: DrawGiftInput,
): Promise<DrawGiftResult> {
  const draw = drawGiftInputSchema.parse(input);
  await assertStaffAreaIsUnlocked();
  return drawGift(draw);
}
