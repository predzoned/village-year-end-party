"use server";

import "server-only";
import { assertStaffAreaIsUnlocked } from "@/features/staff-access";
import {
  type DrawGiftInput,
  type DrawGiftResult,
  type DrawStarterResult,
  drawGiftInputSchema,
} from "./contracts/gift-exchange-dto";
import { drawGift, drawStarter } from "./server";

export async function drawStarterAction(): Promise<DrawStarterResult> {
  await assertStaffAreaIsUnlocked();
  return drawStarter();
}

export async function drawGiftAction(
  input: DrawGiftInput,
): Promise<DrawGiftResult> {
  const draw = drawGiftInputSchema.parse(input);
  await assertStaffAreaIsUnlocked();
  return drawGift(draw);
}
