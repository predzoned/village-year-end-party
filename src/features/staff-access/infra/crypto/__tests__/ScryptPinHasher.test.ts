import { describe, expect, it } from "vitest";
import { ScryptPinHasher } from "../ScryptPinHasher";

describe("ScryptPinHasher", () => {
  it("recognizes the PIN without storing it", async () => {
    const hasher = new ScryptPinHasher();
    const pinHash = await hasher.hash("2468");

    expect(pinHash).not.toContain("2468");
    expect(await hasher.matches("2468", pinHash)).toBe(true);
    expect(await hasher.matches("2469", pinHash)).toBe(false);
  });
});
