import "server-only";
import { currentDatabase, runExclusively } from "@/kernel/server/db/session";
import { RaffleService } from "./application/RaffleService";
import {
  type AddPrizeInput,
  type DrawWinnerInput,
  type DrawWinnerResult,
  type PrizeDto,
  type RaffleChangeResult,
  type RaffleDrawDto,
  type RaffleDto,
  raffleDrawDtoSchema,
  raffleDtoSchema,
} from "./contracts/raffle-dto";
import type { Prize } from "./domain/Prize";
import type { Raffle } from "./domain/Raffle";
import type { RaffleDraw } from "./domain/RaffleDraw";
import { RaffleRefusedError } from "./domain/RaffleRefusedError";
import type { RaffleEntrant } from "./domain/raffle-entry-list";
import { AttendanceRaffleEntryList } from "./infra/AttendanceRaffleEntryList";
import { CryptoIdGenerator } from "./infra/crypto/CryptoIdGenerator";
import { CryptoRandomPicker } from "./infra/crypto/CryptoRandomPicker";
import { DrizzleRaffleRepository } from "./infra/drizzle/DrizzleRaffleRepository";

const service = new RaffleService({
  raffles: new DrizzleRaffleRepository(currentDatabase),
  entryList: new AttendanceRaffleEntryList(),
  random: new CryptoRandomPicker(),
  ids: new CryptoIdGenerator(),
  now: () => new Date(),
});

function toPrizeDto(prize: Prize, raffle: Raffle): PrizeDto {
  return {
    id: prize.id,
    name: prize.name,
    quantity: prize.quantity,
    leftToDraw: raffle.leftToDraw(prize.id),
    hasWinner: raffle.hasWinner(prize.id),
    entriesInNextSpin: raffle.entriesInNextSpin(prize.id),
  };
}

function toDrawDto(draw: RaffleDraw, families: RaffleEntrant[]): RaffleDrawDto {
  return raffleDrawDtoSchema.parse({
    id: draw.id,
    prizeId: draw.prizeId,
    prizeName: draw.prizeName,
    family: families.find((family) => family.number === draw.familyNumber),
    drawnAt: draw.drawnAt.toISOString(),
    isSetAside: draw.setAsideAt !== null,
  });
}

async function toChangeResult(
  change: () => Promise<void>,
): Promise<RaffleChangeResult> {
  try {
    await runExclusively(change);
    return { ok: true };
  } catch (error) {
    if (error instanceof RaffleRefusedError) {
      return { ok: false, error: error.refusal };
    }
    throw error;
  }
}

export async function getRaffle(): Promise<RaffleDto> {
  const { raffle, families } = await service.load();
  return raffleDtoSchema.parse({
    prizes: raffle.prizes.map((prize) => toPrizeDto(prize, raffle)),
    draws: raffle.drawsInOrder.map((draw) => toDrawDto(draw, families)),
    entriesLeft: raffle.familiesWithoutPrize().length,
  });
}

export function addPrize(input: AddPrizeInput): Promise<RaffleChangeResult> {
  return toChangeResult(() => service.addPrize(input));
}

export function removePrize(prizeId: string): Promise<RaffleChangeResult> {
  return toChangeResult(() => service.removePrize(prizeId));
}

export async function drawWinner(
  input: DrawWinnerInput,
): Promise<DrawWinnerResult> {
  try {
    const { draw, entriesInSpin, families } = await runExclusively(() =>
      service.drawWinner(input),
    );
    return { ok: true, draw: toDrawDto(draw, families), entriesInSpin };
  } catch (error) {
    if (error instanceof RaffleRefusedError) {
      return { ok: false, error: error.refusal };
    }
    throw error;
  }
}

export function setDrawAside(drawId: string): Promise<RaffleChangeResult> {
  return toChangeResult(() => service.setAside(drawId));
}

export function clearRaffle(): Promise<void> {
  return runExclusively(() => service.clear());
}
