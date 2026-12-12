import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { createTestDatabase } from "@/kernel/server/db/test-database";
import { DrizzleGiftHandoutRepository } from "../DrizzleGiftHandoutRepository";

const NOW = new Date("2026-12-31T20:00:00Z");

describe("DrizzleGiftHandoutRepository", () => {
  it("keeps handouts, and the database itself refuses to hand out a gift twice", async () => {
    const database = await createTestDatabase();
    await database.execute(
      sql`insert into families (number, name, block, lot, checked_in_at) select n, 'Santos', '1', n, now() from generate_series(1, 3) n`,
    );
    const repository = new DrizzleGiftHandoutRepository(() => database);
    const handout = { receiverNumber: 1, giftNumber: 3, drawnAt: NOW };

    await repository.add(handout);

    await expect(
      repository.add({ receiverNumber: 2, giftNumber: 3, drawnAt: NOW }),
    ).rejects.toThrow();
    expect(await repository.findAllInDrawOrder()).toEqual([handout]);
  });
});
