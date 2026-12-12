import { describe, expect, it } from "vitest";
import { InMemoryGiftHandoutRepository } from "../../infra/in-memory/InMemoryGiftHandoutRepository";
import { InMemoryGiftRegister } from "../../infra/in-memory/InMemoryGiftRegister";
import { GiftExchangeService } from "../GiftExchangeService";

function createService(giftNumbers: number[]) {
  const giftRegister = new InMemoryGiftRegister(giftNumbers);
  const service = new GiftExchangeService({
    handouts: new InMemoryGiftHandoutRepository(),
    giftRegister,
    random: { pickIndex: () => 0 },
    now: () => new Date("2026-12-31T20:00:00Z"),
  });
  return { giftRegister, service };
}

describe("GiftExchangeService", () => {
  it("closes gifts and removals with the first draw (BR-ATT-11, BR-ATT-12)", async () => {
    const { giftRegister, service } = createService([1, 2, 3]);
    await service.load();
    expect(giftRegister.isClosed).toBe(false);

    await service.drawGiftFor(1);
    expect(giftRegister.isClosed).toBe(true);
  });

  it("leaves gifts open when the exchange is refused", async () => {
    const { giftRegister, service } = createService([4]);
    await expect(service.drawGiftFor(4)).rejects.toMatchObject({
      refusal: "needs-two-gifts",
    });
    expect(giftRegister.isClosed).toBe(false);
  });

  it("returns the recorded result when the same spin is pressed twice (BR-GEN-3)", async () => {
    const { service } = createService([1, 2, 3]);
    const first = await service.drawGiftFor(1);
    const second = await service.drawGiftFor(1);

    expect(second.handout).toEqual(first.handout);
    expect((await service.load()).exchange.handouts).toHaveLength(1);
  });
});
