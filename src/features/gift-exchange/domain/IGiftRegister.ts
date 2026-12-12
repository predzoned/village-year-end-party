import type { ExchangeFamily } from "../contracts/gift-exchange-dto";

export interface IGiftRegister {
  listFamiliesWithGifts(): Promise<ExchangeFamily[]>;
  closeGiftsAndRemovals(): Promise<void>;
}
