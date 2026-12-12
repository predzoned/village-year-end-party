import "server-only";
import type { ExchangeFamily } from "../../contracts/gift-exchange-dto";
import type { IGiftRegister } from "../../domain/IGiftRegister";

export class InMemoryGiftRegister implements IGiftRegister {
  isClosed = false;

  constructor(private readonly giftNumbers: number[]) {}

  async listFamiliesWithGifts(): Promise<ExchangeFamily[]> {
    return this.giftNumbers.map((number) => ({
      number,
      name: `Family ${number}`,
      block: "1",
      lot: String(number),
      photoUrl: null,
      isShownByNameOnly: false,
    }));
  }

  async closeGiftsAndRemovals(): Promise<void> {
    this.isClosed = true;
  }
}
