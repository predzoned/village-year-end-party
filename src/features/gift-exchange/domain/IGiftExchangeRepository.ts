import type { GiftExchange } from "./GiftExchange";

export interface IGiftExchangeRepository {
  load(giftNumbers: number[]): Promise<GiftExchange>;
  save(exchange: GiftExchange): Promise<void>;
  clear(): Promise<void>;
}
