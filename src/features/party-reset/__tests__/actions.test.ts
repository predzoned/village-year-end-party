import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearPartyDataAction } from "../actions";
import type { ClearPartyInput } from "../contracts/party-reset-dto";

const { clearPartyData, assertStaffAreaIsUnlocked } = vi.hoisted(() => ({
  clearPartyData: vi.fn(),
  assertStaffAreaIsUnlocked: vi.fn(),
}));

vi.mock("../server", () => ({ clearPartyData }));
vi.mock("@/features/staff-access", () => ({ assertStaffAreaIsUnlocked }));

describe("clearPartyDataAction", () => {
  beforeEach(() => vi.clearAllMocks());

  it("clears only with the confirmation word and an unlocked staff area (BR-GEN-6, BR-GEN-7)", async () => {
    const wrongWord = { confirmation: "yes" } as unknown as ClearPartyInput;
    await expect(clearPartyDataAction(wrongWord)).rejects.toThrow();

    assertStaffAreaIsUnlocked.mockRejectedValueOnce(new Error("locked"));
    await expect(
      clearPartyDataAction({ confirmation: "CLEAR" }),
    ).rejects.toThrow("locked");
    expect(clearPartyData).not.toHaveBeenCalled();

    await clearPartyDataAction({ confirmation: "CLEAR" });
    expect(clearPartyData).toHaveBeenCalledOnce();
  });
});
