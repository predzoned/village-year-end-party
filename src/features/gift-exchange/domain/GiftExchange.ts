import { GiftDrawRefusedError } from "./GiftDrawRefusedError";
import type { GiftHandout } from "./GiftHandout";
import type { IRandomPicker } from "./IRandomPicker";

const MIN_GIFTS = 2;

type GiftExchangeProps = {
  giftNumbers: number[];
  handouts: GiftHandout[];
};

export class GiftExchange {
  private constructor(
    private readonly giftNumbers: readonly number[],
    private handoutsInDrawOrder: readonly GiftHandout[],
  ) {}

  static reconstitute({
    giftNumbers,
    handouts,
  }: GiftExchangeProps): GiftExchange {
    return new GiftExchange(
      [...giftNumbers].sort((first, second) => first - second),
      handouts,
    );
  }

  get handouts(): readonly GiftHandout[] {
    return this.handoutsInDrawOrder;
  }

  get hasEnoughGifts(): boolean {
    return this.giftNumbers.length >= MIN_GIFTS;
  }

  get calledNumber(): number | null {
    return this.waitingNumbers()[0] ?? null;
  }

  // A family's own gift is never in its spin. With two families left, the last one's own gift must leave now,
  // or it would be the only one remaining for it (BR-GEX-6).
  giftsInNextSpin(): number[] {
    const [calledNumber, nextNumber, ...others] = this.waitingNumbers();
    if (calledNumber === undefined) return [];

    const giftsLeft = this.giftsLeft();
    const isNextTheLast = nextNumber !== undefined && others.length === 0;
    if (isNextTheLast && giftsLeft.includes(nextNumber)) return [nextNumber];
    return giftsLeft.filter((giftNumber) => giftNumber !== calledNumber);
  }

  findHandoutTo(receiverNumber: number): GiftHandout | null {
    return (
      this.handoutsInDrawOrder.find(
        (handout) => handout.receiverNumber === receiverNumber,
      ) ?? null
    );
  }

  drawGiftFor(
    receiverNumber: number,
    random: IRandomPicker,
    now: Date,
  ): GiftHandout {
    if (!this.hasEnoughGifts) throw new GiftDrawRefusedError("needs-two-gifts");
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
    this.handoutsInDrawOrder = [...this.handoutsInDrawOrder, handout];
    return handout;
  }

  private waitingNumbers(): number[] {
    return this.giftNumbers.filter((number) => !this.findHandoutTo(number));
  }

  private giftsLeft(): number[] {
    const handedOut = new Set(
      this.handoutsInDrawOrder.map((handout) => handout.giftNumber),
    );
    return this.giftNumbers.filter((number) => !handedOut.has(number));
  }
}
