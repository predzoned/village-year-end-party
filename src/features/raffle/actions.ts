"use server";

import "server-only";
import { assertStaffAreaIsUnlocked } from "@/features/staff-access";
import {
  type AddPrizeInput,
  addPrizeInputSchema,
  type DrawWinnerInput,
  type DrawWinnerResult,
  drawWinnerInputSchema,
  prizeIdSchema,
  type RaffleChangeResult,
  type RedrawWinnerInput,
  redrawWinnerInputSchema,
} from "./contracts/raffle-dto";
import { addPrize, drawWinner, redrawWinner, removePrize } from "./server";

export async function addPrizeAction(
  input: AddPrizeInput,
): Promise<RaffleChangeResult> {
  const prize = addPrizeInputSchema.parse(input);
  await assertStaffAreaIsUnlocked();
  return addPrize(prize);
}

export async function removePrizeAction(
  prizeId: string,
): Promise<RaffleChangeResult> {
  const id = prizeIdSchema.parse(prizeId);
  await assertStaffAreaIsUnlocked();
  return removePrize(id);
}

export async function drawWinnerAction(
  input: DrawWinnerInput,
): Promise<DrawWinnerResult> {
  const spin = drawWinnerInputSchema.parse(input);
  await assertStaffAreaIsUnlocked();
  return drawWinner(spin);
}

export async function redrawWinnerAction(
  input: RedrawWinnerInput,
): Promise<DrawWinnerResult> {
  const spin = redrawWinnerInputSchema.parse(input);
  await assertStaffAreaIsUnlocked();
  return redrawWinner(spin);
}
