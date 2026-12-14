import "server-only";
import { clearAttendance } from "@/features/attendance";
import { clearGiftExchange } from "@/features/gift-exchange";
import { clearRaffle } from "@/features/raffle";
import type { IPartyRecords } from "../domain/IPartyRecords";

export class SlicePartyRecords implements IPartyRecords {
  async clearDrawsAndPrizes(): Promise<void> {
    await clearRaffle();
    await clearGiftExchange();
  }

  clearAttendance(): Promise<void> {
    return clearAttendance();
  }
}
