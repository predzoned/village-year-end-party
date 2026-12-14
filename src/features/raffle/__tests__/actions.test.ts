import { describe, expect, it, vi } from "vitest";
import {
  addPrizeAction,
  drawWinnerAction,
  redrawWinnerAction,
  removePrizeAction,
} from "../actions";

const ID = "7f1b7f9e-7d52-4f4e-9d62-2f3f7f0f3c11";
const { server } = vi.hoisted(() => ({
  server: {
    addPrize: vi.fn(),
    drawWinner: vi.fn(),
    redrawWinner: vi.fn(),
    removePrize: vi.fn(),
  },
}));

vi.mock("../server", () => server);
vi.mock("@/features/staff-access", () => ({
  assertStaffAreaIsUnlocked: vi.fn().mockRejectedValue(new Error("locked")),
}));

describe("raffle actions", () => {
  it("change nothing while the staff area is locked (BR-GEN-7)", async () => {
    const attempts = [
      addPrizeAction({ name: "Fan", quantity: 1 }),
      removePrizeAction(ID),
      drawWinnerAction({ prizeId: ID, spinId: ID }),
      redrawWinnerAction({ drawId: ID, spinId: ID }),
    ];
    for (const attempt of attempts) {
      await expect(attempt).rejects.toThrow("locked");
    }
    for (const serverFunction of Object.values(server)) {
      expect(serverFunction).not.toHaveBeenCalled();
    }
  });
});
