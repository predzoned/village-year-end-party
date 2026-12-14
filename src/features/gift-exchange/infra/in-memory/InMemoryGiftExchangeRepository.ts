import "server-only";
import type { ExchangeStarter } from "../../domain/ExchangeStarter";
import { GiftExchange } from "../../domain/GiftExchange";
import type { GiftHandout } from "../../domain/GiftHandout";
import type { IGiftExchangeRepository } from "../../domain/IGiftExchangeRepository";

export class InMemoryGiftExchangeRepository implements IGiftExchangeRepository {
  private starter: ExchangeStarter | null = null;
  private handouts: GiftHandout[] = [];

  async load(giftNumbers: number[]): Promise<GiftExchange> {
    return GiftExchange.reconstitute({
      giftNumbers,
      starter: this.starter,
      handouts: this.handouts,
    });
  }

  async save(exchange: GiftExchange): Promise<void> {
    this.starter = exchange.starter;
    this.handouts = exchange.handoutsInDrawOrder;
  }

  async clear(): Promise<void> {
    this.starter = null;
    this.handouts = [];
  }
}
