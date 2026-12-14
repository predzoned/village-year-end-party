import type { RaffleFamily } from "../contracts/raffle-dto";

export type RaffleEntrant = RaffleFamily & { broughtGift: boolean };

export interface IRaffleEntryList {
  listFamilies(): Promise<RaffleEntrant[]>;
  closeRemovals(): Promise<void>;
}
