import "server-only";
import { createHash } from "node:crypto";
import { and, eq, gt, lte } from "drizzle-orm";
import type { Database } from "@/kernel/server/db/database";
import type { IStaffSessionStore } from "../../domain/IStaffSessionStore";
import { staffSessionsTable } from "./schema";

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export class DrizzleStaffSessionStore implements IStaffSessionStore {
  constructor(private readonly database: () => Database) {}

  async open(token: string, expiresAt: Date): Promise<void> {
    await this.database()
      .insert(staffSessionsTable)
      .values({ tokenHash: hashToken(token), expiresAt });
  }

  async isOpen(token: string, now: Date): Promise<boolean> {
    const openSessions = await this.database()
      .select()
      .from(staffSessionsTable)
      .where(
        and(
          eq(staffSessionsTable.tokenHash, hashToken(token)),
          gt(staffSessionsTable.expiresAt, now),
        ),
      );
    return openSessions.length > 0;
  }

  async close(token: string): Promise<void> {
    await this.database()
      .delete(staffSessionsTable)
      .where(eq(staffSessionsTable.tokenHash, hashToken(token)));
  }

  async closeExpired(now: Date): Promise<void> {
    await this.database()
      .delete(staffSessionsTable)
      .where(lte(staffSessionsTable.expiresAt, now));
  }
}
