import { describe, expect, it } from "vitest";
import { Address } from "../Address";

describe("Address", () => {
  it.each([
    ["10", "12"],
    ["Block 10", "Lot 12"],
    ["blk. 010", "lot 012"],
    [" 10 ", " 12 "],
  ])("reads block %j and lot %j as the same place", (block, lot) => {
    expect(Address.of(block, lot).equals(Address.of("10", "12"))).toBe(true);
  });

  it("tells 10A from 10 and keeps a lone zero", () => {
    expect(Address.of("10a", "1").block).toBe("10A");
    expect(Address.of("10a", "1").equals(Address.of("10", "1"))).toBe(false);
    expect(Address.of("0", "1").block).toBe("0");
  });

  it("keeps the typed text when only the word itself was typed", () => {
    expect(Address.of("Block", "Lot").block).toBe("BLOCK");
  });
});
