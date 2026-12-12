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

function redraw(raffle: Raffle, drawId: string, spinId: string) {
  return raffle.redrawWinner({ drawId, spinId, random: PICK_FIRST, now: NOW });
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
    expect(raffle.entriesInNextSpin()).toEqual([3]);
  });

  it("refuses to spin when every family with a gift has won", () => {
    const raffle = createRaffle([1]);
    draw(raffle, "rice-cooker", "spin-1");
    expect(() => draw(raffle, "fan", "spin-2")).toThrow(
      refusal("no-entries-left"),
    );
  });

  it("draws a new winner for the same prize and keeps the first result on record (BR-RAF-6)", () => {
    const raffle = createRaffle([1, 3, 5]);
    draw(raffle, "fan", "spin-1");
    const newDraw = redraw(raffle, "spin-1", "spin-2");

    expect(newDraw).toMatchObject({ prizeId: "fan", familyNumber: 3 });
    expect(raffle.leftToDraw("fan")).toBe(0);
    expect(raffle.findDraw("spin-1")).toMatchObject({
      familyNumber: 1,
      setAsideAt: NOW,
    });
  });

  it("leaves a family that already left out of every later spin (BR-RAF-6)", () => {
    const raffle = createRaffle([1, 3, 5]);
    draw(raffle, "fan", "spin-1");
    redraw(raffle, "spin-1", "spin-2");

    expect(raffle.entriesInNextSpin()).toEqual([5]);
    expect(draw(raffle, "rice-cooker", "spin-3").familyNumber).toBe(5);
  });

  it("can spin again more than once for the same prize (BR-RAF-6)", () => {
    const raffle = createRaffle([1, 3, 5]);
    draw(raffle, "fan", "spin-1");
    redraw(raffle, "spin-1", "spin-2");

    expect(redraw(raffle, "spin-2", "spin-3").familyNumber).toBe(5);
    expect(raffle.leftToDraw("fan")).toBe(0);
  });

  it("spins again only for the latest result (BR-RAF-7)", () => {
    const raffle = createRaffle([1, 3, 5]);
    draw(raffle, "rice-cooker", "spin-1");
    draw(raffle, "fan", "spin-2");
    expect(() => redraw(raffle, "spin-1", "spin-3")).toThrow(
      refusal("not-the-latest-draw"),
    );
  });

  it("keeps the result when no other family is left to draw (BR-RAF-7)", () => {
    const raffle = createRaffle([1]);
    draw(raffle, "fan", "spin-1");

    expect(() => redraw(raffle, "spin-1", "spin-2")).toThrow(
      refusal("nobody-else-to-draw"),
    );
    expect(raffle.hasWinner("fan")).toBe(true);
    expect(raffle.drawsInOrder).toHaveLength(1);
  });
});
