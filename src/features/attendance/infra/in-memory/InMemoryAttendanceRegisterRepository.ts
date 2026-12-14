import "server-only";
import { AttendanceRegister } from "../../domain/AttendanceRegister";
import type { IAttendanceRegisterRepository } from "../../domain/IAttendanceRegisterRepository";

export class InMemoryAttendanceRegisterRepository
  implements IAttendanceRegisterRepository
{
  private register = AttendanceRegister.empty();

  async load(): Promise<AttendanceRegister> {
    return this.register;
  }

  async save(register: AttendanceRegister): Promise<void> {
    this.register = register;
  }
}
