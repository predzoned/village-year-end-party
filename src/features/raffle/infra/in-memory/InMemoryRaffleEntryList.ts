import "server-only";
import type {
  IRaffleEntryList,
  RaffleEntrant,
} from "../../domain/raffle-entry-list";

export class InMemoryRaffleEntryList implements IRaffleEntryList {
  areRemovalsClosed = false;

  constructor(private readonly broughtGiftByNumber: Record<number, boolean>) {}

  async listFamilies(): Promise<RaffleEntrant[]> {
    return Object.entries(this.broughtGiftByNumber).map(
      ([number, broughtGift]) => ({
        number: Number(number),
        name: `Family ${number}`,
        block: "1",
        lot: number,
        photoUrl: null,
        isShownByNameOnly: false,
        broughtGift,
      }),
    );
  }

  async closeRemovals(): Promise<void> {
    this.areRemovalsClosed = true;
  }
}
