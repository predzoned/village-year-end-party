import { sql } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/kernel/server/db/database";
import { createTestDatabase } from "@/kernel/server/db/test-database";
import { DrizzleRaffleRepository } from "../DrizzleRaffleRepository";

const PRIZE_ID = "11111111-1111-4111-8111-111111111111";
const UNWON_PRIZE_ID = "44444444-4444-4444-8444-444444444444";
const SPIN_ID = "22222222-2222-4222-8222-222222222222";
const SECOND_SPIN_ID = "33333333-3333-4333-8333-333333333333";
const NOW = new Date("2026-12-31T21:00:00Z");
const A_MINUTE_LATER = new Date("2026-12-31T21:01:00Z");
const PICK_FIRST = { pickIndex: () => 0 };

describe("DrizzleRaffleRepository", () => {
  let repository: DrizzleRaffleRepository;

  beforeAll(async () => {
    const database: Database = await createTestDatabase();
    await database.execute(
      sql`insert into families (number, name, block, lot, checked_in_at) values (1, 'Santos', '1', '1', now()), (2, 'Reyes', '1', '2', now())`,
    );
    repository = new DrizzleRaffleRepository(() => database);
  });

  it("saves prizes, draws and the result of spinning again", async () => {
    const raffle = await repository.load([1, 2]);
    raffle.addPrize({ id: PRIZE_ID, name: "Fan", quantity: 1, addedAt: NOW });
    raffle.drawWinner({
      prizeId: PRIZE_ID,
      spinId: SPIN_ID,
      random: PICK_FIRST,
      now: NOW,
    });
    await repository.save(raffle);

    const drawn = await repository.load([1, 2]);
    drawn.redrawWinner({
      drawId: SPIN_ID,
      spinId: SECOND_SPIN_ID,
      random: PICK_FIRST,
      now: A_MINUTE_LATER,
    });
    await repository.save(drawn);

    const reloaded = await repository.load([1, 2]);
    expect(reloaded.hasWinner(PRIZE_ID)).toBe(true);
    expect(reloaded.entriesInNextSpin()).toEqual([]);
    expect(reloaded.drawsInOrder).toEqual([
      {
        id: SPIN_ID,
        prizeId: PRIZE_ID,
        prizeName: "Fan",
        familyNumber: 1,
        drawnAt: NOW,
        setAsideAt: A_MINUTE_LATER,
      },
      {
        id: SECOND_SPIN_ID,
        prizeId: PRIZE_ID,
        prizeName: "Fan",
        familyNumber: 2,
        drawnAt: A_MINUTE_LATER,
        setAsideAt: null,
      },
    ]);
  });

  it("removes a prize that nobody has won", async () => {
    const raffle = await repository.load([]);
    raffle.addPrize({
      id: UNWON_PRIZE_ID,
      name: "Mug",
      quantity: 1,
      addedAt: NOW,
    });
    await repository.save(raffle);
    raffle.removePrize(UNWON_PRIZE_ID);
    await repository.save(raffle);

    const { prizes } = await repository.load([]);
    expect(prizes.map((prize) => prize.name)).toEqual(["Fan"]);
  });

  it("clears everything", async () => {
    await repository.clear();
    expect((await repository.load([1])).drawsInOrder).toEqual([]);
  });
});
