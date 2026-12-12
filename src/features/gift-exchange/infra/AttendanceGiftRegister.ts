import "server-only";
import {
  closeGifts,
  closeRemovals,
  type FamilyDto,
  listFamilies,
} from "@/features/attendance";
import {
  type ExchangeFamily,
  exchangeFamilySchema,
} from "../contracts/gift-exchange-dto";
import type { IGiftRegister } from "../domain/IGiftRegister";

function toExchangeFamily(family: FamilyDto): ExchangeFamily {
  return exchangeFamilySchema.parse(family);
}

export class AttendanceGiftRegister implements IGiftRegister {
  async listFamiliesWithGifts(): Promise<ExchangeFamily[]> {
    const families = await listFamilies();
    return families
      .filter((family) => family.gift === "brought")
      .map(toExchangeFamily);
  }

  async closeGiftsAndRemovals(): Promise<void> {
    await closeGifts();
    await closeRemovals();
  }
}
