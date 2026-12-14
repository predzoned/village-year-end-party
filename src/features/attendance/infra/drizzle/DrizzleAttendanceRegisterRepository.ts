import "server-only";
import type { Database } from "@/kernel/server/db/database";
import { AttendanceRegister } from "../../domain/AttendanceRegister";
import type { IAttendanceRegisterRepository } from "../../domain/IAttendanceRegisterRepository";
import { attendanceRegisterTable } from "./schema";

const ONLY_ROW_ID = 1;

export class DrizzleAttendanceRegisterRepository
  implements IAttendanceRegisterRepository
{
  constructor(private readonly database: () => Database) {}

  async load(): Promise<AttendanceRegister> {
    const [row] = await this.database().select().from(attendanceRegisterTable);
    return row
      ? AttendanceRegister.reconstitute(row)
      : AttendanceRegister.empty();
  }

  async save(register: AttendanceRegister): Promise<void> {
    const row = {
      lastNumber: register.lastNumber,
      giftsClosedAt: register.giftsClosedAt,
      removalsClosedAt: register.removalsClosedAt,
    };
    await this.database()
      .insert(attendanceRegisterTable)
      .values({ id: ONLY_ROW_ID, ...row })
      .onConflictDoUpdate({ target: attendanceRegisterTable.id, set: row });
  }
}
