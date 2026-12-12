import "server-only";
import { currentDatabase, runExclusively } from "@/kernel/server/db/session";
import { GiftExchangeService } from "./application/GiftExchangeService";
import {
  type DrawGiftInput,
  type DrawGiftResult,
  type ExchangeFamily,
  type GiftExchangeDto,
  type GiftHandoutDto,
  giftExchangeDtoSchema,
  giftHandoutDtoSchema,
} from "./contracts/gift-exchange-dto";
import { GiftDrawRefusedError } from "./domain/GiftDrawRefusedError";
import type { GiftExchange } from "./domain/GiftExchange";
import type { GiftHandout } from "./domain/GiftHandout";
import { AttendanceGiftRegister } from "./infra/AttendanceGiftRegister";
import { CryptoRandomPicker } from "./infra/crypto/CryptoRandomPicker";
import { DrizzleGiftHandoutRepository } from "./infra/drizzle/DrizzleGiftHandoutRepository";

const service = new GiftExchangeService({
  handouts: new DrizzleGiftHandoutRepository(currentDatabase),
  giftRegister: new AttendanceGiftRegister(),
  random: new CryptoRandomPicker(),
  now: () => new Date(),
});

function findFamily(
  families: ExchangeFamily[],
  number: number | null,
): ExchangeFamily | null {
  return families.find((family) => family.number === number) ?? null;
}

function toHandoutDto(
  handout: GiftHandout,
  families: ExchangeFamily[],
): GiftHandoutDto {
  return giftHandoutDtoSchema.parse({
    receiver: findFamily(families, handout.receiverNumber),
    giver: findFamily(families, handout.giftNumber),
    drawnAt: handout.drawnAt.toISOString(),
  });
}

function statusOf(exchange: GiftExchange): GiftExchangeDto["status"] {
  if (!exchange.hasEnoughGifts) return "needs-gifts";
  if (exchange.handouts.length === 0) return "not-started";
  return exchange.calledNumber === null ? "finished" : "in-progress";
}

export async function getGiftExchange(): Promise<GiftExchangeDto> {
  const { exchange, families } = await service.load();
  return giftExchangeDtoSchema.parse({
    status: statusOf(exchange),
    giftCount: families.length,
    calledFamily: findFamily(families, exchange.calledNumber),
    giftsInNextSpin: exchange.giftsInNextSpin(),
    handouts: exchange.handouts.map((handout) =>
      toHandoutDto(handout, families),
    ),
  });
}

export async function drawGift(input: DrawGiftInput): Promise<DrawGiftResult> {
  try {
    const { handout, giftsInSpin, families } = await runExclusively(() =>
      service.drawGiftFor(input.receiverNumber),
    );
    return { ok: true, handout: toHandoutDto(handout, families), giftsInSpin };
  } catch (error) {
    if (error instanceof GiftDrawRefusedError) {
      return { ok: false, error: error.refusal };
    }
    throw error;
  }
}

export function clearGiftExchange(): Promise<void> {
  return runExclusively(() => service.clear());
}
