import type { ExchangeStarter } from "./ExchangeStarter";
import { GiftDrawRefusedError } from "./GiftDrawRefusedError";
import type { GiftHandout } from "./GiftHandout";
import type { IRandomPicker } from "./IRandomPicker";

const MIN_GIFTS = 2;

type GiftExchangeProps = {
  giftNumbers: readonly number[];
  starter: ExchangeStarter | null;
  handouts: readonly GiftHandout[];
};

// The exchange is one chain: a random family starts, and the family whose gift was drawn is called next (BR-GEX-3).
export class GiftExchange {
  private constructor(private props: GiftExchangeProps) {}

  static reconstitute(props: GiftExchangeProps): GiftExchange {
    return new GiftExchange({
      ...props,
      giftNumbers: [...props.giftNumbers].sort(
        (first, second) => first - second,
      ),
    });
  }

  get giftNumbers(): readonly number[] {
    return this.props.giftNumbers;
  }

  get starter(): ExchangeStarter | null {
    return this.props.starter;
  }

  get hasEnoughGifts(): boolean {
    return this.props.giftNumbers.length >= MIN_GIFTS;
  }

  // Follows the chain itself instead of trusting the clock, so the order is always right.
  get handoutsInDrawOrder(): GiftHandout[] {
    const handoutByReceiver = new Map(
      this.props.handouts.map((handout) => [handout.receiverNumber, handout]),
    );
    const chain: GiftHandout[] = [];
    let next = handoutByReceiver.get(this.props.starter?.familyNumber ?? 0);
    while (next && chain.length < this.props.handouts.length) {
      chain.push(next);
      next = handoutByReceiver.get(next.giftNumber);
    }
    return chain;
  }

  get calledNumber(): number | null {
    if (!this.props.starter) return null;
    const starterNumber = this.props.starter.familyNumber;
    const latestHandout = this.handoutsInDrawOrder.at(-1);
    if (!latestHandout) return starterNumber;
    return latestHandout.giftNumber === starterNumber
      ? null
      : latestHandout.giftNumber;
  }

  // The starter's gift waits for the last spin. Drawn earlier, it would call a family that already has its gift
  // and leave the others waiting (BR-GEX-6).
  giftsInNextSpin(): number[] {
    if (!this.props.starter || this.calledNumber === null) return [];
    const starterNumber = this.props.starter.familyNumber;
    const handedOut = new Set(
      this.props.handouts.map((handout) => handout.giftNumber),
    );
    const giftsBeforeTheLast = this.props.giftNumbers.filter(
      (number) => !handedOut.has(number) && number !== starterNumber,
    );
    return giftsBeforeTheLast.length > 0 ? giftsBeforeTheLast : [starterNumber];
  }

  findHandoutTo(receiverNumber: number): GiftHandout | null {
    return (
      this.props.handouts.find(
        (handout) => handout.receiverNumber === receiverNumber,
      ) ?? null
    );
  }

  drawStarter(random: IRandomPicker, now: Date): ExchangeStarter {
    this.assertHasEnoughGifts();
    if (this.props.starter) return this.props.starter;
    const { giftNumbers } = this.props;
    const starter: ExchangeStarter = {
      familyNumber: giftNumbers[random.pickIndex(giftNumbers.length)],
      drawnAt: now,
    };
    this.props = { ...this.props, starter };
    return starter;
  }

  drawGiftFor(
    receiverNumber: number,
    random: IRandomPicker,
    now: Date,
  ): GiftHandout {
    this.assertHasEnoughGifts();
    if (!this.props.starter) throw new GiftDrawRefusedError("no-starter-yet");
    if (this.calledNumber === null) {
      throw new GiftDrawRefusedError("exchange-finished");
    }
    if (this.calledNumber !== receiverNumber) {
      throw new GiftDrawRefusedError("family-not-called");
    }

    const giftsInSpin = this.giftsInNextSpin();
    const handout: GiftHandout = {
      receiverNumber,
      giftNumber: giftsInSpin[random.pickIndex(giftsInSpin.length)],
      drawnAt: now,
    };
    this.props = {
      ...this.props,
      handouts: [...this.props.handouts, handout],
    };
    return handout;
  }

  private assertHasEnoughGifts(): void {
    if (!this.hasEnoughGifts) throw new GiftDrawRefusedError("needs-two-gifts");
  }
}
