import "server-only";
import type { GiftHandout } from "../../domain/GiftHandout";
import type { IGiftHandoutRepository } from "../../domain/IGiftHandoutRepository";

export class InMemoryGiftHandoutRepository implements IGiftHandoutRepository {
  private handouts: GiftHandout[] = [];

  async findAllInDrawOrder(): Promise<GiftHandout[]> {
    return [...this.handouts];
  }

  async add(handout: GiftHandout): Promise<void> {
    this.handouts.push(handout);
  }

  async removeAll(): Promise<void> {
    this.handouts = [];
  }
}
