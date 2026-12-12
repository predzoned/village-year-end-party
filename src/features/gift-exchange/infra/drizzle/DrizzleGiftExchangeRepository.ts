import "server-only";
import type { Database } from "@/kernel/server/db/database";
import { GiftExchange } from "../../domain/GiftExchange";
import type { IGiftExchangeRepository } from "../../domain/IGiftExchangeRepository";
import { giftExchangeStarterTable, giftHandoutsTable } from "./schema";

const ONLY_ROW_ID = 1;

export class DrizzleGiftExchangeRepository implements IGiftExchangeRepository {
  constructor(private readonly database: () => Database) {}

  async load(giftNumbers: number[]): Promise<GiftExchange> {
    const [starter] = await this.database()
      .select()
      .from(giftExchangeStarterTable);
    const handouts = await this.database().select().from(giftHandoutsTable);
    return GiftExchange.reconstitute({
      giftNumbers,
      starter: starter ?? null,
      handouts,
    });
  }

  // Draws are only ever added, so a row that is already saved is left as it is (BR-GEN-5).
  async save(exchange: GiftExchange): Promise<void> {
    const { starter, handoutsInDrawOrder } = exchange;
    if (starter) {
      await this.database()
        .insert(giftExchangeStarterTable)
        .values({
          id: ONLY_ROW_ID,
          familyNumber: starter.familyNumber,
          drawnAt: starter.drawnAt,
        })
        .onConflictDoNothing({ target: giftExchangeStarterTable.id });
    }
    if (handoutsInDrawOrder.length > 0) {
      await this.database()
        .insert(giftHandoutsTable)
        .values(handoutsInDrawOrder)
        .onConflictDoNothing({ target: giftHandoutsTable.receiverNumber });
    }
  }

  async clear(): Promise<void> {
    await this.database().delete(giftHandoutsTable);
    await this.database().delete(giftExchangeStarterTable);
  }
}
