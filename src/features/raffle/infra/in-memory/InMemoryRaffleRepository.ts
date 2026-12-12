import "server-only";
import type { IRaffleRepository } from "../../domain/IRaffleRepository";
import { Raffle } from "../../domain/Raffle";

export class InMemoryRaffleRepository implements IRaffleRepository {
  private saved: Pick<Raffle, "prizes" | "drawsInOrder"> = {
    prizes: [],
    drawsInOrder: [],
  };

  async load(familyNumbersWithGift: number[]): Promise<Raffle> {
    return Raffle.reconstitute({
      prizes: [...this.saved.prizes],
      drawsInOrder: [...this.saved.drawsInOrder],
      familyNumbersWithGift,
    });
  }

  async save(raffle: Raffle): Promise<void> {
    this.saved = raffle;
  }

  async clear(): Promise<void> {
    this.saved = { prizes: [], drawsInOrder: [] };
  }
}
