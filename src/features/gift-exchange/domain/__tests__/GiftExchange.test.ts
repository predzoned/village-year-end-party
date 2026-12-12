import { describe, expect, it } from "vitest";
import { GiftExchange } from "../GiftExchange";
import type { GiftHandout } from "../GiftHandout";

const NOW = new Date("2026-12-31T20:00:00Z");
const PICK_FIRST = { pickIndex: () => 0 };

function handout(receiverNumber: number, giftNumber: number): GiftHandout {
  return { receiverNumber, giftNumber, drawnAt: NOW };
}

function refusal(error: string) {
  return expect.objectContaining({ refusal: error });
}

describe("GiftExchange", () => {
  it("spins the gifts that are left, without the called family's own", () => {
    const exchange = GiftExchange.reconstitute({
      giftNumbers: [1, 3, 5, 8],
      handouts: [handout(1, 5)],
    });
    expect(exchange.calledNumber).toBe(3);
    expect(exchange.giftsInNextSpin()).toEqual([1, 8]);
  });

  it("keeps the last family away from its own gift (BR-GEX-6)", () => {
    const exchange = GiftExchange.reconstitute({
      giftNumbers: [1, 3, 5],
      handouts: [handout(1, 3)],
    });
    expect(exchange.giftsInNextSpin()).toEqual([5]);

    expect(exchange.drawGiftFor(3, PICK_FIRST, NOW).giftNumber).toBe(5);
    expect(exchange.drawGiftFor(5, PICK_FIRST, NOW).giftNumber).toBe(1);
  });

  it("needs at least two gifts (BR-GEX-7)", () => {
    const exchange = GiftExchange.reconstitute({
      giftNumbers: [4],
      handouts: [],
    });
    expect(() => exchange.drawGiftFor(4, PICK_FIRST, NOW)).toThrow(
      refusal("needs-two-gifts"),
    );
  });

  it("draws only for the family being called (BR-GEX-3)", () => {
    const exchange = GiftExchange.reconstitute({
      giftNumbers: [8, 2, 5],
      handouts: [],
    });
    expect(exchange.calledNumber).toBe(2);
    expect(() => exchange.drawGiftFor(5, PICK_FIRST, NOW)).toThrow(
      refusal("family-not-called"),
    );
  });

  it.each([2, 3, 4, 7, 300])(
    "gives each of %i families exactly one gift, never its own (BR-GEX-2, 4, 5)",
    (familyCount) => {
      const giftNumbers = Array.from(
        { length: familyCount },
        (_, index) => index + 1,
      );
      const roundCount = familyCount > 50 ? 3 : 300;
      for (let round = 0; round < roundCount; round += 1) {
        const exchange = GiftExchange.reconstitute({
          giftNumbers,
          handouts: [],
        });
        const random = {
          pickIndex: (count: number) => Math.floor(Math.random() * count),
        };
        while (exchange.calledNumber !== null) {
          exchange.drawGiftFor(exchange.calledNumber, random, NOW);
        }

        const { handouts } = exchange;
        expect(handouts.map((h) => h.receiverNumber)).toEqual(giftNumbers);
        expect(new Set(handouts.map((h) => h.giftNumber)).size).toBe(
          familyCount,
        );
        expect(handouts.every((h) => h.giftNumber !== h.receiverNumber)).toBe(
          true,
        );
      }
    },
  );
});
