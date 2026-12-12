import type {
  AddPrizeInput,
  DrawWinnerInput,
  RedrawWinnerInput,
} from "../contracts/raffle-dto";
import type { IIdGenerator } from "../domain/IIdGenerator";
import type { IRaffleRepository } from "../domain/IRaffleRepository";
import type { IRandomPicker } from "../domain/IRandomPicker";
import type { Raffle } from "../domain/Raffle";
import type { RaffleDraw } from "../domain/RaffleDraw";
import type {
  IRaffleEntryList,
  RaffleEntrant,
} from "../domain/raffle-entry-list";

type RaffleServiceDependencies = {
  raffles: IRaffleRepository;
  entryList: IRaffleEntryList;
  random: IRandomPicker;
  ids: IIdGenerator;
  now: () => Date;
};

type LoadedRaffle = { raffle: Raffle; families: RaffleEntrant[] };

type Spin = { spinId: string; random: IRandomPicker; now: Date };

type WinnerDraw = {
  draw: RaffleDraw;
  entriesInSpin: number[];
  families: RaffleEntrant[];
};

export class RaffleService {
  constructor(private readonly deps: RaffleServiceDependencies) {}

  async load(): Promise<LoadedRaffle> {
    const families = await this.deps.entryList.listFamilies();
    const raffle = await this.deps.raffles.load(
      families
        .filter((family) => family.broughtGift)
        .map((family) => family.number),
    );
    return { raffle, families };
  }

  async addPrize(input: AddPrizeInput): Promise<void> {
    const { raffle } = await this.load();
    raffle.addPrize({
      ...input,
      id: this.deps.ids.next(),
      addedAt: this.deps.now(),
    });
    await this.deps.raffles.save(raffle);
  }

  async removePrize(prizeId: string): Promise<void> {
    const { raffle } = await this.load();
    raffle.removePrize(prizeId);
    await this.deps.raffles.save(raffle);
  }

  drawWinner({ prizeId, spinId }: DrawWinnerInput): Promise<WinnerDraw> {
    return this.spinOnce(spinId, (raffle, spin) =>
      raffle.drawWinner({ prizeId, ...spin }),
    );
  }

  redrawWinner({ drawId, spinId }: RedrawWinnerInput): Promise<WinnerDraw> {
    return this.spinOnce(spinId, (raffle, spin) =>
      raffle.redrawWinner({ drawId, ...spin }),
    );
  }

  clear(): Promise<void> {
    return this.deps.raffles.clear();
  }

  private async spinOnce(
    spinId: string,
    drawFrom: (raffle: Raffle, spin: Spin) => RaffleDraw,
  ): Promise<WinnerDraw> {
    const { raffle, families } = await this.load();
    const earlierDraw = raffle.findDraw(spinId);
    if (earlierDraw) {
      return {
        draw: earlierDraw,
        entriesInSpin: [earlierDraw.familyNumber],
        families,
      };
    }

    const entriesInSpin = raffle.entriesInNextSpin();
    const draw = drawFrom(raffle, {
      spinId,
      random: this.deps.random,
      now: this.deps.now(),
    });
    await this.deps.entryList.closeRemovals();
    await this.deps.raffles.save(raffle);
    return { draw, entriesInSpin, families };
  }
}
