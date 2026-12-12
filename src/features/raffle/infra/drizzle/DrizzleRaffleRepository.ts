import "server-only";
import { asc, notInArray } from "drizzle-orm";
import type { Database } from "@/kernel/server/db/database";
import type { IRaffleRepository } from "../../domain/IRaffleRepository";
import { Raffle } from "../../domain/Raffle";
import { raffleDrawsTable, rafflePrizesTable } from "./schema";

export class DrizzleRaffleRepository implements IRaffleRepository {
  constructor(private readonly database: () => Database) {}

  async load(familyNumbersWithGift: number[]): Promise<Raffle> {
    const prizes = await this.database()
      .select()
      .from(rafflePrizesTable)
      .orderBy(asc(rafflePrizesTable.addedAt));
    const drawsInOrder = await this.database()
      .select()
      .from(raffleDrawsTable)
      .orderBy(asc(raffleDrawsTable.drawnAt));
    return Raffle.reconstitute({ prizes, drawsInOrder, familyNumbersWithGift });
  }

  async save(raffle: Raffle): Promise<void> {
    for (const prize of raffle.prizes) {
      await this.database()
        .insert(rafflePrizesTable)
        .values(prize)
        .onConflictDoNothing();
    }
    for (const draw of raffle.drawsInOrder) {
      await this.database()
        .insert(raffleDrawsTable)
        .values(draw)
        .onConflictDoUpdate({
          target: raffleDrawsTable.id,
          set: { prizeId: draw.prizeId, setAsideAt: draw.setAsideAt },
        });
    }
    await this.database()
      .delete(rafflePrizesTable)
      .where(
        notInArray(
          rafflePrizesTable.id,
          raffle.prizes.map((prize) => prize.id),
        ),
      );
  }

  async clear(): Promise<void> {
    await this.database().delete(raffleDrawsTable);
    await this.database().delete(rafflePrizesTable);
  }
}
