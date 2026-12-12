import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryRaffleEntryList } from "../../infra/in-memory/InMemoryRaffleEntryList";
import { InMemoryRaffleRepository } from "../../infra/in-memory/InMemoryRaffleRepository";
import { RaffleService } from "../RaffleService";

const PRIZE_ID = "prize-1";

describe("RaffleService", () => {
  let service: RaffleService;
  let entryList: InMemoryRaffleEntryList;

  beforeEach(async () => {
    entryList = new InMemoryRaffleEntryList({ 1: true, 2: false, 3: true });
    service = new RaffleService({
      raffles: new InMemoryRaffleRepository(),
      entryList,
      random: { pickIndex: () => 0 },
      ids: { next: () => PRIZE_ID },
      now: () => new Date("2026-12-31T21:00:00Z"),
    });
    await service.addPrize({ name: "Rice cooker", quantity: 2 });
  });

  it("spins once for each family that brought a gift and nobody else (BR-RAF-3, BR-RAF-4)", async () => {
    const { entriesInSpin } = await service.drawWinner({
      prizeId: PRIZE_ID,
      spinId: "spin-1",
    });
    expect(entriesInSpin).toEqual([1, 3]);
  });

  it("makes one draw when the same spin is pressed twice (BR-GEN-3)", async () => {
    const spin = { prizeId: PRIZE_ID, spinId: "spin-1" };
    const first = await service.drawWinner(spin);
    const second = await service.drawWinner(spin);

    expect(second.draw).toEqual(first.draw);
    expect((await service.load()).raffle.drawsInOrder).toHaveLength(1);
  });

  it("spins again once when the button is pressed twice (BR-GEN-3, BR-RAF-6)", async () => {
    await service.drawWinner({ prizeId: PRIZE_ID, spinId: "spin-1" });
    const spin = { drawId: "spin-1", spinId: "spin-2" };
    const first = await service.redrawWinner(spin);
    const second = await service.redrawWinner(spin);

    expect(first.entriesInSpin).toEqual([3]);
    expect(second.draw).toEqual(first.draw);
    const { raffle } = await service.load();
    expect(raffle.drawsInOrder.map((draw) => draw.familyNumber)).toEqual([
      1, 3,
    ]);
  });

  it("closes check-in removal with the first draw (BR-ATT-12)", async () => {
    expect(entryList.areRemovalsClosed).toBe(false);
    await service.drawWinner({ prizeId: PRIZE_ID, spinId: "spin-1" });
    expect(entryList.areRemovalsClosed).toBe(true);
  });
});
