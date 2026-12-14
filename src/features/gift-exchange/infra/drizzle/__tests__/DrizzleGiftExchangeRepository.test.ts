import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { createTestDatabase } from "@/kernel/server/db/test-database";
import { GiftExchange } from "../../../domain/GiftExchange";
import { DrizzleGiftExchangeRepository } from "../DrizzleGiftExchangeRepository";

const GIFT_NUMBERS = [1, 2, 3];
const NOW = new Date("2026-12-31T20:00:00Z");
const PICK_FIRST = { pickIndex: () => 0 };

async function createRepository() {
  const database = await createTestDatabase();
  await database.execute(
    sql`insert into families (number, name, block, lot, checked_in_at) select n, 'Santos', '1', n, now() from generate_series(1, 3) n`,
  );
  return new DrizzleGiftExchangeRepository(() => database);
}

describe("DrizzleGiftExchangeRepository", () => {
  it("continues a saved exchange where it stopped, and clears it", async () => {
    const repository = await createRepository();
    const exchange = await repository.load(GIFT_NUMBERS);
    exchange.drawStarter(PICK_FIRST, NOW);
    await repository.save(exchange);
    exchange.drawGiftFor(1, PICK_FIRST, NOW);
    await repository.save(exchange);

    const reloaded = await repository.load(GIFT_NUMBERS);
    expect(reloaded.starter).toMatchObject({ familyNumber: 1, drawnAt: NOW });
    expect(reloaded.handoutsInDrawOrder).toEqual([
      { receiverNumber: 1, giftNumber: 2, drawnAt: NOW },
    ]);
    expect(reloaded.calledNumber).toBe(2);

    await repository.clear();
    expect((await repository.load(GIFT_NUMBERS)).starter).toBeNull();
  });

  it("lets the database itself refuse to hand out a gift twice", async () => {
    const repository = await createRepository();
    const giftDrawnTwice = GiftExchange.reconstitute({
      giftNumbers: GIFT_NUMBERS,
      starter: { familyNumber: 1, drawnAt: NOW },
      handouts: [
        { receiverNumber: 1, giftNumber: 3, drawnAt: NOW },
        { receiverNumber: 3, giftNumber: 2, drawnAt: NOW },
        { receiverNumber: 2, giftNumber: 3, drawnAt: NOW },
      ],
    });
    await expect(repository.save(giftDrawnTwice)).rejects.toThrow();
  });
});
