import type { StaffPin } from "./StaffPin";

export interface IStaffPinRepository {
  find(): Promise<StaffPin | null>;
  save(pin: StaffPin): Promise<void>;
}
