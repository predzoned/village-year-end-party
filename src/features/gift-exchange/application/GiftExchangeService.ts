import type { ExchangeFamily } from "../contracts/gift-exchange-dto";
import { GiftExchange } from "../domain/GiftExchange";
import type { GiftHandout } from "../domain/GiftHandout";
import type { IGiftHandoutRepository } from "../domain/IGiftHandoutRepository";
import type { IGiftRegister } from "../domain/IGiftRegister";
import type { IRandomPicker } from "../domain/IRandomPicker";

type GiftExchangeServiceDependencies = {
  handouts: IGiftHandoutRepository;
  giftRegister: IGiftRegister;
  random: IRandomPicker;
  now: () => Date;
};

type LoadedExchange = {
  exchange: GiftExchange;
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
    const [families, handouts] = await Promise.all([
      this.deps.giftRegister.listFamiliesWithGifts(),
      this.deps.handouts.findAllInDrawOrder(),
    ]);
    const giftNumbers = families.map((family) => family.number);
    return {
      exchange: GiftExchange.reconstitute({ giftNumbers, handouts }),
      families,
    };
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
    await this.deps.giftRegister.closeGiftsAndRemovals();
    await this.deps.handouts.add(handout);
    return { handout, giftsInSpin, families };
  }

  clear(): Promise<void> {
    return this.deps.handouts.removeAll();
  }
}
