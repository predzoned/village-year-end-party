import { describe, expect, it } from "vitest";
import { pickSecureIndex } from "../secure-random";

const PICKS = 30_000;
const CHOICES = 3;

describe("pickSecureIndex", () => {
  it("reaches every index about equally often", () => {
    const counts = new Array<number>(CHOICES).fill(0);
    for (let pick = 0; pick < PICKS; pick += 1) {
      counts[pickSecureIndex(CHOICES)] += 1;
    }

    const expected = PICKS / CHOICES;
    for (const count of counts) {
      expect(Math.abs(count - expected)).toBeLessThan(expected * 0.1);
    }
  });
});
