import "server-only";
import type { Database } from "@/kernel/server/db/database";
import type { IStaffPinRepository } from "../../domain/IStaffPinRepository";
import { StaffPin } from "../../domain/StaffPin";
import { staffPinTable } from "./schema";

const ONLY_ROW_ID = 1;

export class DrizzleStaffPinRepository implements IStaffPinRepository {
  constructor(private readonly database: () => Database) {}

  async find(): Promise<StaffPin | null> {
    const [row] = await this.database().select().from(staffPinTable);
    return row ? StaffPin.reconstitute(row) : null;
  }

  async save(pin: StaffPin): Promise<void> {
    const row = {
      pinHash: pin.pinHash,
      failedAttempts: pin.failedAttempts,
      lockedUntil: pin.lockedUntil,
    };
    await this.database()
      .insert(staffPinTable)
      .values({ id: ONLY_ROW_ID, ...row })
      .onConflictDoUpdate({ target: staffPinTable.id, set: row });
  }
}
