import type { IPartyRecords } from "../domain/IPartyRecords";

export class PartyResetService {
  constructor(private readonly records: IPartyRecords) {}

  // Draws point at families, so they must go first.
  async clearEverything(): Promise<void> {
    await this.records.clearDrawsAndPrizes();
    await this.records.clearAttendance();
  }
}
