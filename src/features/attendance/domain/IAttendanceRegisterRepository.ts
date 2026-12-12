import type { AttendanceRegister } from "./AttendanceRegister";

export interface IAttendanceRegisterRepository {
  load(): Promise<AttendanceRegister>;
  save(register: AttendanceRegister): Promise<void>;
}
