import { describe, expect, it, vi } from "vitest";
import { drawGiftAction } from "../actions";

const { drawGift } = vi.hoisted(() => ({ drawGift: vi.fn() }));

vi.mock("../server", () => ({ drawGift }));
vi.mock("@/features/staff-access", () => ({
  assertStaffAreaIsUnlocked: vi.fn().mockRejectedValue(new Error("locked")),
}));

describe("drawGiftAction", () => {
  it("draws nothing while the staff area is locked (BR-GEN-7)", async () => {
    await expect(drawGiftAction({ receiverNumber: 1 })).rejects.toThrow(
      "locked",
    );
    expect(drawGift).not.toHaveBeenCalled();
  });
});
