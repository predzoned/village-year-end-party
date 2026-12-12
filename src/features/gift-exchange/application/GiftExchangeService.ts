import type { ExchangeFamily } from "../contracts/gift-exchange-dto";
import type { ExchangeStarter } from "../domain/ExchangeStarter";
import type { GiftExchange } from "../domain/GiftExchange";
import type { GiftHandout } from "../domain/GiftHandout";
import type { IGiftExchangeRepository } from "../domain/IGiftExchangeRepository";
import type { IGiftRegister } from "../domain/IGiftRegister";
import type { IRandomPicker } from "../domain/IRandomPicker";

type GiftExchangeServiceDependencies = {
  exchanges: IGiftExchangeRepository;
  giftRegister: IGiftRegister;
  random: IRandomPicker;
  now: () => Date;
};

type LoadedExchange = {
  exchange: GiftExchange;
  families: ExchangeFamily[];
};

type StarterDraw = {
  starter: ExchangeStarter;
  numbersInSpin: readonly number[];
  families: ExchangeFamily[];
};

type GiftDraw = {
  handout: GiftHandout;
  giftsInSpin: number[];
  families: ExchangeFamily[];
};

export class GiftExchangeService {
  constructor(private readonly deps: GiftExchangeServiceDependencies) {}

  async load(): Promise<LoadedExchange> {
    const families = await this.deps.giftRegister.listFamiliesWithGifts();
    const exchange = await this.deps.exchanges.load(
      families.map((family) => family.number),
    );
    return { exchange, families };
  }

  // Pressed twice, this returns the recorded starter again, not a new one (BR-GEN-3).
  async drawStarter(): Promise<StarterDraw> {
    const { exchange, families } = await this.load();
    const starter = exchange.drawStarter(this.deps.random, this.deps.now());
    await this.deps.giftRegister.closeGiftsAndRemovals();
    await this.deps.exchanges.save(exchange);
    return { starter, numbersInSpin: exchange.giftNumbers, families };
  }

  // A second press for a family that already has its gift gets the recorded result back, not a new draw (BR-GEN-3).
  async drawGiftFor(receiverNumber: number): Promise<GiftDraw> {
    const { exchange, families } = await this.load();
    const earlierHandout = exchange.findHandoutTo(receiverNumber);
    if (earlierHandout) {
      return {
        handout: earlierHandout,
        giftsInSpin: [earlierHandout.giftNumber],
        families,
      };
    }

    const giftsInSpin = exchange.giftsInNextSpin();
    const handout = exchange.drawGiftFor(
      receiverNumber,
      this.deps.random,
      this.deps.now(),
    );
    await this.deps.exchanges.save(exchange);
    return { handout, giftsInSpin, families };
  }

  clear(): Promise<void> {
    return this.deps.exchanges.clear();
  }
}
