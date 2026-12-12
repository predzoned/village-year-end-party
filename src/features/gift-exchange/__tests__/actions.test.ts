import { describe, expect, it, vi } from "vitest";
import { drawGiftAction, drawStarterAction } from "../actions";

const { drawGift, drawStarter } = vi.hoisted(() => ({
  drawGift: vi.fn(),
  drawStarter: vi.fn(),
}));

vi.mock("../server", () => ({ drawGift, drawStarter }));
vi.mock("@/features/staff-access", () => ({
  assertStaffAreaIsUnlocked: vi.fn().mockRejectedValue(new Error("locked")),
}));

describe("gift exchange actions", () => {
  it("draws nothing while the staff area is locked (BR-GEN-7)", async () => {
    await expect(drawGiftAction({ receiverNumber: 1 })).rejects.toThrow(
      "locked",
    );
    await expect(drawStarterAction()).rejects.toThrow("locked");
    expect(drawGift).not.toHaveBeenCalled();
    expect(drawStarter).not.toHaveBeenCalled();
  });
});
