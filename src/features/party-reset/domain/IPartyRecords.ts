export interface IPartyRecords {
  clearDrawsAndPrizes(): Promise<void>;
  clearAttendance(): Promise<void>;
}
