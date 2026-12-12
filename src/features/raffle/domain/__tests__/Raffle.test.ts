import { describe, expect, it } from "vitest";
import type { Prize } from "../Prize";
import { Raffle } from "../Raffle";

const NOW = new Date("2026-12-31T21:00:00Z");
const PICK_FIRST = { pickIndex: () => 0 };

const RICE_COOKER: Prize = {
  id: "rice-cooker",
  name: "Rice cooker",
  quantity: 2,
  addedAt: NOW,
};
const FAN: Prize = { id: "fan", name: "Fan", quantity: 1, addedAt: NOW };

function createRaffle(familyNumbersWithGift: number[]): Raffle {
  return Raffle.reconstitute({
    prizes: [RICE_COOKER, FAN],
    drawsInOrder: [],
    familyNumbersWithGift,
  });
}

function draw(raffle: Raffle, prizeId: string, spinId: string) {
  return raffle.drawWinner({ prizeId, spinId, random: PICK_FIRST, now: NOW });
}

function refusal(error: string) {
  return expect.objectContaining({ refusal: error });
}

describe("Raffle", () => {
  it("counts down a prize with several winners (BR-RAF-1)", () => {
    const raffle = createRaffle([1, 3, 5]);
    draw(raffle, "rice-cooker", "spin-1");
    expect(raffle.leftToDraw("rice-cooker")).toBe(1);

    draw(raffle, "rice-cooker", "spin-2");
    expect(() => draw(raffle, "rice-cooker", "spin-3")).toThrow(
      refusal("none-left-of-prize"),
    );
  });

  it("keeps a prize that has a winner (BR-RAF-2)", () => {
    const raffle = createRaffle([1, 3]);
    draw(raffle, "rice-cooker", "spin-1");

    expect(() => raffle.removePrize("rice-cooker")).toThrow(
      refusal("prize-has-winner"),
    );
    expect(raffle.prizes).toContain(RICE_COOKER);
  });

  it("takes a winner out of the raffle (BR-RAF-5)", () => {
    const raffle = createRaffle([1, 3]);
    expect(draw(raffle, "rice-cooker", "spin-1").familyNumber).toBe(1);
    expect(raffle.entriesInNextSpin("rice-cooker")).toEqual([3]);
    expect(raffle.entriesInNextSpin("fan")).toEqual([3]);
  });

  it("refuses to spin when every family with a gift has won", () => {
    const raffle = createRaffle([1]);
    draw(raffle, "rice-cooker", "spin-1");
    expect(() => draw(raffle, "fan", "spin-2")).toThrow(
      refusal("no-entries-left"),
    );
  });

  it("sets an absent winner aside for that prize only and keeps the record (BR-RAF-6)", () => {
    const raffle = createRaffle([1, 3]);
    draw(raffle, "rice-cooker", "spin-1");
    raffle.setAside("spin-1", NOW);

    expect(raffle.leftToDraw("rice-cooker")).toBe(2);
    expect(raffle.entriesInNextSpin("rice-cooker")).toEqual([3]);
    expect(raffle.entriesInNextSpin("fan")).toEqual([1, 3]);
    expect(raffle.findDraw("spin-1")?.setAsideAt).toEqual(NOW);
  });

  it("sets aside only the latest result (BR-GEN-5)", () => {
    const raffle = createRaffle([1, 3]);
    draw(raffle, "rice-cooker", "spin-1");
    draw(raffle, "fan", "spin-2");
    expect(() => raffle.setAside("spin-1", NOW)).toThrow(
      refusal("not-the-latest-draw"),
    );
  });

  it("keeps the record of a set-aside result when its prize is removed", () => {
    const raffle = createRaffle([1, 3]);
    draw(raffle, "fan", "spin-1");
    raffle.setAside("spin-1", NOW);
    raffle.removePrize("fan");
    expect(raffle.findDraw("spin-1")).toMatchObject({
      prizeId: null,
      prizeName: "Fan",
    });
  });
});
