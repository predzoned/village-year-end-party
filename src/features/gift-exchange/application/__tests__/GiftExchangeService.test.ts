import { describe, expect, it } from "vitest";
import { InMemoryGiftExchangeRepository } from "../../infra/in-memory/InMemoryGiftExchangeRepository";
import { InMemoryGiftRegister } from "../../infra/in-memory/InMemoryGiftRegister";
import { GiftExchangeService } from "../GiftExchangeService";

function createService(giftNumbers: number[]) {
  const giftRegister = new InMemoryGiftRegister(giftNumbers);
  const picks = [1, 0];
  const service = new GiftExchangeService({
    exchanges: new InMemoryGiftExchangeRepository(),
    giftRegister,
    random: { pickIndex: () => picks.shift() ?? 0 },
    now: () => new Date("2026-12-31T20:00:00Z"),
  });
  return { giftRegister, service };
}

describe("GiftExchangeService", () => {
  it("closes gifts and removals when the first family is drawn (BR-ATT-11, BR-ATT-12)", async () => {
    const { giftRegister, service } = createService([1, 2, 3]);
    await service.load();
    expect(giftRegister.isClosed).toBe(false);

    await service.drawStarter();
    expect(giftRegister.isClosed).toBe(true);
  });

  it("leaves gifts open when the exchange is refused", async () => {
    const { giftRegister, service } = createService([4]);
    await expect(service.drawStarter()).rejects.toMatchObject({
      refusal: "needs-two-gifts",
    });
    expect(giftRegister.isClosed).toBe(false);
  });

  it("returns the recorded result when a spin is pressed twice (BR-GEN-3)", async () => {
    const { service } = createService([1, 2, 3]);
    const { starter } = await service.drawStarter();
    expect((await service.drawStarter()).starter).toEqual(starter);

    const first = await service.drawGiftFor(starter.familyNumber);
    const second = await service.drawGiftFor(starter.familyNumber);
    expect(second.handout).toEqual(first.handout);
    const { exchange } = await service.load();
    expect(exchange.handoutsInDrawOrder).toHaveLength(1);
    expect(exchange.calledNumber).toBe(first.handout.giftNumber);
  });
});
