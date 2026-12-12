import type { IRandomPicker } from "./IRandomPicker";
import type { Prize } from "./Prize";
import type { RaffleDraw } from "./RaffleDraw";
import { RaffleRefusedError } from "./RaffleRefusedError";

type RaffleProps = {
  prizes: Prize[];
  drawsInOrder: RaffleDraw[];
  familyNumbersWithGift: number[];
};

type SpinRequest = {
  prizeId: string;
  spinId: string;
  random: IRandomPicker;
  now: Date;
};

export class Raffle {
  private constructor(private props: RaffleProps) {}

  static reconstitute(props: RaffleProps): Raffle {
    return new Raffle(props);
  }

  get prizes(): readonly Prize[] {
    return this.props.prizes;
  }

  get drawsInOrder(): readonly RaffleDraw[] {
    return this.props.drawsInOrder;
  }

  addPrize(prize: Prize): void {
    this.props = { ...this.props, prizes: [...this.props.prizes, prize] };
  }

  removePrize(prizeId: string): void {
    this.getPrize(prizeId);
    if (this.hasWinner(prizeId)) {
      throw new RaffleRefusedError("prize-has-winner");
    }
    this.props = {
      ...this.props,
      prizes: this.props.prizes.filter((prize) => prize.id !== prizeId),
      drawsInOrder: this.props.drawsInOrder.map((draw) =>
        draw.prizeId === prizeId ? { ...draw, prizeId: null } : draw,
      ),
    };
  }

  hasWinner(prizeId: string): boolean {
    return this.winningDraws().some((draw) => draw.prizeId === prizeId);
  }

  leftToDraw(prizeId: string): number {
    const winnerCount = this.winningDraws().filter(
      (draw) => draw.prizeId === prizeId,
    ).length;
    return this.getPrize(prizeId).quantity - winnerCount;
  }

  familiesWithoutPrize(): number[] {
    const winners = new Set(
      this.winningDraws().map((draw) => draw.familyNumber),
    );
    return this.props.familyNumbersWithGift.filter(
      (number) => !winners.has(number),
    );
  }

  // A family set aside for this prize sits out its new spins, but stays in for other prizes (BR-RAF-6).
  entriesInNextSpin(prizeId: string): number[] {
    const setAsideForPrize = new Set(
      this.props.drawsInOrder
        .filter((draw) => draw.prizeId === prizeId && draw.setAsideAt !== null)
        .map((draw) => draw.familyNumber),
    );
    return this.familiesWithoutPrize().filter(
      (number) => !setAsideForPrize.has(number),
    );
  }

  findDraw(drawId: string): RaffleDraw | null {
    return this.props.drawsInOrder.find((draw) => draw.id === drawId) ?? null;
  }

  drawWinner({ prizeId, spinId, random, now }: SpinRequest): RaffleDraw {
    const prize = this.getPrize(prizeId);
    if (this.leftToDraw(prizeId) < 1) {
      throw new RaffleRefusedError("none-left-of-prize");
    }
    const entries = this.entriesInNextSpin(prizeId);
    if (entries.length === 0) throw new RaffleRefusedError("no-entries-left");

    const draw: RaffleDraw = {
      id: spinId,
      prizeId,
      prizeName: prize.name,
      familyNumber: entries[random.pickIndex(entries.length)],
      drawnAt: now,
      setAsideAt: null,
    };
    this.props = {
      ...this.props,
      drawsInOrder: [...this.props.drawsInOrder, draw],
    };
    return draw;
  }

  // Only the latest result can be set aside: the Host sees right away that nobody stands up,
  // and an older win cannot be taken back later (BR-GEN-5).
  setAside(drawId: string, now: Date): void {
    const latestDraw = this.props.drawsInOrder.at(-1);
    if (latestDraw?.id !== drawId) {
      throw new RaffleRefusedError("not-the-latest-draw");
    }
    if (latestDraw.setAsideAt) return;
    this.props = {
      ...this.props,
      drawsInOrder: [
        ...this.props.drawsInOrder.slice(0, -1),
        { ...latestDraw, setAsideAt: now },
      ],
    };
  }

  private winningDraws(): RaffleDraw[] {
    return this.props.drawsInOrder.filter((draw) => draw.setAsideAt === null);
  }

  private getPrize(prizeId: string): Prize {
    const prize = this.props.prizes.find(({ id }) => id === prizeId);
    if (!prize) throw new RaffleRefusedError("prize-not-found");
    return prize;
  }
}
