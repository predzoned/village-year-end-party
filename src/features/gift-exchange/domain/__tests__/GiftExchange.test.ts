import { describe, expect, it } from "vitest";
import { GiftExchange } from "../GiftExchange";
import type { GiftHandout } from "../GiftHandout";

const NOW = new Date("2026-12-31T20:00:00Z");
const PICK_FIRST = { pickIndex: () => 0 };
const PICK_LAST = { pickIndex: (count: number) => count - 1 };
const PICK_ANY = {
  pickIndex: (count: number) => Math.floor(Math.random() * count),
};

function handout(receiverNumber: number, giftNumber: number): GiftHandout {
  return { receiverNumber, giftNumber, drawnAt: NOW };
}

function exchangeStartedBy(
  starterNumber: number,
  giftNumbers: number[],
  handouts: GiftHandout[] = [],
): GiftExchange {
  return GiftExchange.reconstitute({
    giftNumbers,
    starter: { familyNumber: starterNumber, drawnAt: NOW },
    handouts,
  });
}

function notStarted(giftNumbers: number[]): GiftExchange {
  return GiftExchange.reconstitute({
    giftNumbers,
    starter: null,
    handouts: [],
  });
}

function refusal(error: string) {
  return expect.objectContaining({ refusal: error });
}

describe("GiftExchange", () => {
  it("draws the first family at random, not by number (BR-GEX-3)", () => {
    const exchange = notStarted([1, 3, 5, 8]);
    expect(exchange.calledNumber).toBeNull();

    expect(exchange.drawStarter(PICK_LAST, NOW).familyNumber).toBe(8);
    expect(exchange.calledNumber).toBe(8);
  });

  it("keeps the first family once it was drawn (BR-GEN-5)", () => {
    const exchange = exchangeStartedBy(5, [1, 5, 7]);
    expect(exchange.drawStarter(PICK_FIRST, NOW).familyNumber).toBe(5);
  });

  it("calls the family whose gift was drawn next (BR-GEX-3)", () => {
    const exchange = exchangeStartedBy(5, [1, 5, 7]);
    expect(exchange.drawGiftFor(5, PICK_LAST, NOW).giftNumber).toBe(7);
    expect(exchange.calledNumber).toBe(7);
  });

  it("keeps the first family's gift for the last spin (BR-GEX-6)", () => {
    const exchange = exchangeStartedBy(5, [1, 5, 7]);
    expect(exchange.giftsInNextSpin()).toEqual([1, 7]);
    exchange.drawGiftFor(5, PICK_LAST, NOW);
    expect(exchange.giftsInNextSpin()).toEqual([1]);
    exchange.drawGiftFor(7, PICK_FIRST, NOW);
    expect(exchange.giftsInNextSpin()).toEqual([5]);
    exchange.drawGiftFor(1, PICK_FIRST, NOW);

    expect(exchange.calledNumber).toBeNull();
    expect(exchange.giftsInNextSpin()).toEqual([]);
    expect(() => exchange.drawGiftFor(5, PICK_FIRST, NOW)).toThrow(
      refusal("exchange-finished"),
    );
  });

  it("puts saved handouts in the order they were drawn, whatever order they arrive in", () => {
    const exchange = exchangeStartedBy(
      5,
      [1, 2, 5, 7],
      [handout(2, 1), handout(5, 7), handout(7, 2)],
    );
    expect(
      exchange.handoutsInDrawOrder.map((drawn) => drawn.receiverNumber),
    ).toEqual([5, 7, 2]);
    expect(exchange.calledNumber).toBe(1);
  });

  it("needs at least two gifts (BR-GEX-7)", () => {
    expect(() => notStarted([4]).drawStarter(PICK_FIRST, NOW)).toThrow(
      refusal("needs-two-gifts"),
    );
  });

  it("hands out nothing before the first family is drawn, or to a family that is not called", () => {
    expect(() => notStarted([1, 2]).drawGiftFor(1, PICK_FIRST, NOW)).toThrow(
      refusal("no-starter-yet"),
    );
    expect(() =>
      exchangeStartedBy(5, [1, 5, 7]).drawGiftFor(1, PICK_FIRST, NOW),
    ).toThrow(refusal("family-not-called"));
  });

  it.each([2, 3, 4, 7, 300])(
    "gives each of %i families exactly one gift, never its own, in one unbroken chain (BR-GEX-2 to 6)",
    (familyCount) => {
      const giftNumbers = Array.from(
        { length: familyCount },
        (_, index) => index + 1,
      );
      const roundCount = familyCount > 50 ? 2 : 300;
      for (let round = 0; round < roundCount; round += 1) {
        const exchange = notStarted(giftNumbers);
        exchange.drawStarter(PICK_ANY, NOW);
        while (exchange.calledNumber !== null) {
          const { giftNumber } = exchange.drawGiftFor(
            exchange.calledNumber,
            PICK_ANY,
            NOW,
          );
          expect([giftNumber, null]).toContain(exchange.calledNumber);
        }

        const handouts = exchange.handoutsInDrawOrder;
        const receivers = new Set(handouts.map((h) => h.receiverNumber));
        const gifts = new Set(handouts.map((h) => h.giftNumber));
        expect(handouts).toHaveLength(familyCount);
        expect(receivers.size).toBe(familyCount);
        expect(gifts.size).toBe(familyCount);
        expect(handouts.every((h) => h.giftNumber !== h.receiverNumber)).toBe(
          true,
        );
      }
    },
  );
});
