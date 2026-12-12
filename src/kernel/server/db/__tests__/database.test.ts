import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { createDatabaseSession } from "../database";
import { createTestDatabase } from "../test-database";

describe("runExclusively", () => {
  it("undoes everything, nested work included, when the work fails", async () => {
    const session = createDatabaseSession(await createTestDatabase());

    await expect(
      session.runExclusively(async () => {
        await session.runExclusively(async () => {
          await session
            .current()
            .execute(sql`update attendance_register set last_number = 9`);
        });
        throw new Error("stop");
      }),
    ).rejects.toThrow("stop");

    const { rows } = (await session
      .current()
      .execute(sql`select last_number as count from attendance_register`)) as {
      rows: unknown[];
    };
    expect(rows).toEqual([{ count: 0 }]);
  });
});
