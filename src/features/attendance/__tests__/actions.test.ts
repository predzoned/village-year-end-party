import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  checkInFamilyAction,
  correctFamilyDetailsAction,
  recordGiftAction,
  removeFamilyAction,
} from "../actions";

const { server, assertStaffAreaIsUnlocked } = vi.hoisted(() => ({
  server: {
    checkInFamily: vi.fn(),
    correctFamilyDetails: vi.fn(),
    recordGift: vi.fn(),
    removeFamily: vi.fn(),
  },
  assertStaffAreaIsUnlocked: vi.fn(),
}));

vi.mock("../server", () => server);
vi.mock("@/features/staff-access", () => ({ assertStaffAreaIsUnlocked }));

const PASS = "7f1b7f9e-7d52-4f4e-9d62-2f3f7f0f3c11";

describe("attendance actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    assertStaffAreaIsUnlocked.mockRejectedValue(new Error("locked"));
  });

  it("checks in a family without the staff PIN (BR-GEN-7)", async () => {
    const input = {
      name: "Santos Family",
      block: "1",
      lot: "2",
      isSharedAddressConfirmed: false,
    };
    await checkInFamilyAction(input);
    expect(server.checkInFamily).toHaveBeenCalledWith(input);
  });

  it("refuses a check-in without a name, block or lot (BR-ATT-3)", async () => {
    await expect(
      checkInFamilyAction({
        name: " ",
        block: "1",
        lot: "2",
        isSharedAddressConfirmed: false,
      }),
    ).rejects.toThrow();
    expect(server.checkInFamily).not.toHaveBeenCalled();
  });

  it("refuses staff-only changes while the staff area is locked", async () => {
    const details = { number: 1, name: "Reyes", block: "1", lot: "2" };
    await expect(correctFamilyDetailsAction(details)).rejects.toThrow("locked");
    await expect(removeFamilyAction(1)).rejects.toThrow("locked");
    await expect(
      recordGiftAction({ number: 1, gift: "brought" }),
    ).rejects.toThrow("locked");
    expect(server.correctFamilyDetails).not.toHaveBeenCalled();
    expect(server.removeFamily).not.toHaveBeenCalled();
    expect(server.recordGift).not.toHaveBeenCalled();
  });

  it("passes a check-in pass on, for the slice itself to verify", async () => {
    const input = { number: 1, gift: "brought", pass: PASS } as const;
    await recordGiftAction(input);
    expect(server.recordGift).toHaveBeenCalledWith(input);
  });
});
