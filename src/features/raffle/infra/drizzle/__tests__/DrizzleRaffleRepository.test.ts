import { sql } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/kernel/server/db/database";
import { createTestDatabase } from "@/kernel/server/db/test-database";
import { DrizzleRaffleRepository } from "../DrizzleRaffleRepository";

const PRIZE_ID = "11111111-1111-4111-8111-111111111111";
const SPIN_ID = "22222222-2222-4222-8222-222222222222";
const NOW = new Date("2026-12-31T21:00:00Z");

describe("DrizzleRaffleRepository", () => {
  let repository: DrizzleRaffleRepository;

  beforeAll(async () => {
    const database: Database = await createTestDatabase();
    await database.execute(
      sql`insert into families (number, name, block, lot, checked_in_at) values (1, 'Santos', '1', '1', now())`,
    );
    repository = new DrizzleRaffleRepository(() => database);
  });

  it("saves prizes, draws, set-aside results and removals", async () => {
    const raffle = await repository.load([1]);
    raffle.addPrize({ id: PRIZE_ID, name: "Fan", quantity: 1, addedAt: NOW });
    raffle.drawWinner({
      prizeId: PRIZE_ID,
      spinId: SPIN_ID,
      random: { pickIndex: () => 0 },
      now: NOW,
    });
    await repository.save(raffle);
    const drawn = await repository.load([1]);
    expect(drawn.hasWinner(PRIZE_ID)).toBe(true);

    drawn.setAside(SPIN_ID, NOW);
    drawn.removePrize(PRIZE_ID);
    await repository.save(drawn);

    const reloaded = await repository.load([1]);
    expect(reloaded.prizes).toEqual([]);
    expect(reloaded.findDraw(SPIN_ID)).toEqual({
      id: SPIN_ID,
      prizeId: null,
      prizeName: "Fan",
      familyNumber: 1,
      drawnAt: NOW,
      setAsideAt: NOW,
    });
  });

  it("clears everything", async () => {
    await repository.clear();
    expect((await repository.load([1])).drawsInOrder).toEqual([]);
  });
});
