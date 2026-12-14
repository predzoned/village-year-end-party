import type { Raffle } from "./Raffle";

export interface IRaffleRepository {
  load(familyNumbersWithGift: number[]): Promise<Raffle>;
  save(raffle: Raffle): Promise<void>;
  clear(): Promise<void>;
}
