"use client";

import Link from "next/link";
import { useState } from "react";
import { FamilyCard } from "@/features/attendance/ui";
import { Button } from "@/kernel/ui/button";
import { Confetti } from "@/kernel/ui/confetti";
import { Roulette } from "@/kernel/ui/roulette";
import type {
  PrizeDto,
  RaffleDrawDto,
  RaffleDto,
} from "../contracts/raffle-dto";
import { PrizePicker } from "./PrizePicker";
import { raffleRefusalMessage } from "./raffle-messages";
import { useRaffleSpin } from "./useRaffleSpin";

function firstPrizeLeft(prizes: PrizeDto[]): PrizeDto | null {
  return prizes.find((prize) => prize.leftToDraw > 0) ?? null;
}

function stageHeading(
  spinningDraw: RaffleDrawDto | null,
  nextPrize: PrizeDto | null,
): string {
  if (spinningDraw) return `Spinning for: ${spinningDraw.prizeName}`;
  return nextPrize ? `Next prize: ${nextPrize.name}` : "The raffle is finished";
}

function Winner({ draw }: { draw: RaffleDrawDto }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-balance text-5xl text-gold">
        Number {draw.family.number} wins!
      </h2>
      <FamilyCard family={draw.family} size="large" />
      <p className="text-3xl">Prize: {draw.prizeName}</p>
    </section>
  );
}

function LatestResult({
  draw,
  isBusy,
  onSpinAgain,
}: {
  draw: RaffleDrawDto;
  isBusy: boolean;
  onSpinAgain: (drawId: string) => void;
}) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground">
      Latest winner: #{draw.family.number} {draw.family.name}, {draw.prizeName}
      <Button
        variant="outline"
        disabled={isBusy}
        onClick={() => onSpinAgain(draw.id)}
      >
        Spin again for this prize
      </Button>
    </p>
  );
}

export function RaffleStage({ raffle }: { raffle: RaffleDto }) {
  const [pickedPrizeId, setPickedPrizeId] = useState<string | null>(null);
  const {
    spin,
    isBusy,
    errorMessage,
    spinForPrize,
    spinAgain,
    showResult,
    prepareNextSpin,
  } = useRaffleSpin();

  const pickedPrize = raffle.prizes.find(
    (prize) => prize.id === pickedPrizeId && prize.leftToDraw > 0,
  );
  const prize = pickedPrize ?? firstPrizeLeft(raffle.prizes);
  const entriesWaiting = prize ? raffle.entriesInNextSpin : [];
  const entries = spin?.entriesInSpin ?? entriesWaiting;
  const latestDraw = raffle.draws.at(-1);

  if (raffle.prizes.length === 0) {
    return (
      <div className="flex max-w-2xl flex-col items-start gap-5">
        <h1 className="text-5xl">Add the prizes first</h1>
        <p className="text-muted-foreground text-xl">
          The raffle draws one prize at a time from your list.
        </p>
        <Button size="xl" asChild>
          <Link href="/raffle/prizes">Add prizes</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid flex-1 items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {entries.length > 0 ? (
        <Roulette
          entries={entries}
          result={spin?.draw.family.number ?? null}
          onSettled={showResult}
          className="mx-auto max-h-[78vh]"
        />
      ) : (
        <p className="text-balance text-center text-3xl text-muted-foreground">
          {prize
            ? raffleRefusalMessage("no-entries-left")
            : "Every prize has been won."}
        </p>
      )}
      <div className="flex flex-col gap-7" aria-live="polite">
        <h1 className="sr-only">Raffle</h1>
        {spin?.isSettled ? (
          <>
            <Confetti />
            <Winner draw={spin.draw} />
            <div className="flex flex-wrap gap-3">
              <Button size="xl" disabled={isBusy} onClick={prepareNextSpin}>
                Next draw
              </Button>
              <Button
                size="xl"
                variant="outline"
                disabled={isBusy}
                onClick={() => spinAgain(spin.draw.id)}
              >
                Spin again for this prize
              </Button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-balance text-4xl">
              {stageHeading(spin?.draw ?? null, prize)}
            </h2>
            <PrizePicker
              prizes={raffle.prizes}
              chosenPrizeId={spin?.draw.prizeId ?? prize?.id ?? null}
              isDisabled={isBusy}
              onChoose={setPickedPrizeId}
            />
            {prize ? (
              <Button
                size="xl"
                className="h-20 self-start px-12 font-heading text-4xl"
                disabled={isBusy || entries.length === 0}
                onClick={() => spinForPrize(prize.id)}
              >
                {spin ? "Spinning…" : "Spin"}
              </Button>
            ) : null}
            {latestDraw && !spin ? (
              <LatestResult
                draw={latestDraw}
                isBusy={isBusy}
                onSpinAgain={spinAgain}
              />
            ) : null}
          </>
        )}
        {errorMessage ? (
          <p role="alert" className="font-medium text-destructive text-lg">
            {errorMessage}
          </p>
        ) : null}
      </div>
    </div>
  );
}
