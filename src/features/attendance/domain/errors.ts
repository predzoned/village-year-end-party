import type { AttendanceRefusal } from "../contracts/family-dto";
import type { Family } from "./Family";

export class AttendanceRefusedError extends Error {
  constructor(readonly refusal: AttendanceRefusal) {
    super(`Attendance refused: ${refusal}`);
    this.name = "AttendanceRefusedError";
  }
}

export class AddressAlreadyCheckedInError extends Error {
  constructor(readonly families: Family[]) {
    super("Another family already checked in from this address");
    this.name = "AddressAlreadyCheckedInError";
  }
}
