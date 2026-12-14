import "server-only";
import type { IStaffPinRepository } from "../../domain/IStaffPinRepository";
import type { StaffPin } from "../../domain/StaffPin";

export class InMemoryStaffPinRepository implements IStaffPinRepository {
  private pin: StaffPin | null = null;

  async find(): Promise<StaffPin | null> {
    return this.pin;
  }

  async save(pin: StaffPin): Promise<void> {
    this.pin = pin;
  }
}
