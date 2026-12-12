import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryStaffPinRepository } from "../../infra/in-memory/InMemoryStaffPinRepository";
import { InMemoryStaffSessionStore } from "../../infra/in-memory/InMemoryStaffSessionStore";
import { StaffAccessService } from "../StaffAccessService";

const ONE_MINUTE_MS = 60_000;
const THIRTEEN_HOURS_MS = 13 * 60 * ONE_MINUTE_MS;

describe("StaffAccessService", () => {
  let service: StaffAccessService;
  let now: Date;

  beforeEach(() => {
    now = new Date("2026-12-31T18:00:00Z");
    let tokenCount = 0;
    service = new StaffAccessService({
      pins: new InMemoryStaffPinRepository(),
      sessions: new InMemoryStaffSessionStore(),
      hasher: {
        hash: async (pin) => `hashed ${pin}`,
        matches: async (pin, pinHash) => pinHash === `hashed ${pin}`,
      },
      tokens: {
        next: () => {
          tokenCount += 1;
          return `token-${tokenCount}`;
        },
      },
      now: () => now,
    });
  });

  it("lets the product owner set the PIN once (BR-GEN-7)", async () => {
    expect(await service.getStatus(null)).toBe("no-pin-yet");
    expect(await service.setUpPin("2468")).toEqual({
      ok: true,
      token: "token-1",
    });
    expect(await service.setUpPin("1111")).toEqual({
      ok: false,
      error: "pin-already-set",
    });
    expect(await service.getStatus(null)).toBe("locked");
  });

  it("opens with the right PIN and closes when locked", async () => {
    await service.setUpPin("2468");
    expect(await service.unlock("0000")).toEqual({
      ok: false,
      error: "wrong-pin",
    });
    expect(await service.unlock("2468")).toMatchObject({ ok: true });
    expect(await service.getStatus("token-2")).toBe("unlocked");

    await service.lock("token-2");
    expect(await service.getStatus("token-2")).toBe("locked");
  });

  it("pauses for a minute after five wrong tries, even for the right PIN", async () => {
    await service.setUpPin("2468");
    for (let attempt = 1; attempt < 5; attempt += 1) {
      await service.unlock("0000");
    }
    const tooMany = { ok: false, error: "too-many-tries" };
    expect(await service.unlock("0000")).toEqual(tooMany);
    expect(await service.unlock("2468")).toEqual(tooMany);

    now = new Date(now.getTime() + ONE_MINUTE_MS);
    expect(await service.unlock("2468")).toMatchObject({ ok: true });
  });

  it("ends a session on its own after the party", async () => {
    await service.setUpPin("2468");
    now = new Date(now.getTime() + THIRTEEN_HOURS_MS);
    expect(await service.isUnlocked("token-1")).toBe(false);
  });
});
