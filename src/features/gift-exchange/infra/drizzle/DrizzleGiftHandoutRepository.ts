import "server-only";
import { asc } from "drizzle-orm";
import type { Database } from "@/kernel/server/db/database";
import type { GiftHandout } from "../../domain/GiftHandout";
import type { IGiftHandoutRepository } from "../../domain/IGiftHandoutRepository";
import { giftHandoutsTable } from "./schema";

export class DrizzleGiftHandoutRepository implements IGiftHandoutRepository {
  constructor(private readonly database: () => Database) {}

  async findAllInDrawOrder(): Promise<GiftHandout[]> {
    return this.database()
      .select()
      .from(giftHandoutsTable)
      .orderBy(
        asc(giftHandoutsTable.drawnAt),
        asc(giftHandoutsTable.receiverNumber),
      );
  }

  async add(handout: GiftHandout): Promise<void> {
    await this.database().insert(giftHandoutsTable).values(handout);
  }

  async removeAll(): Promise<void> {
    await this.database().delete(giftHandoutsTable);
  }
}
