"use client";

import { FamilyCard } from "@/features/attendance/ui";
import { Button } from "@/kernel/ui/button";
import { Confetti } from "@/kernel/ui/confetti";
import { Roulette } from "@/kernel/ui/roulette";
import type {
  ExchangeFamily,
  GiftExchangeDto,
} from "../contracts/gift-exchange-dto";
import { DrawnGift, DrawnStarter } from "./exchange-results";
import { useExchangeSpin } from "./useExchangeSpin";

function NeedsGifts({ giftCount }: { giftCount: number }) {
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <h1 className="text-5xl">The exchange needs two gifts to start</h1>
      <p className="text-muted-foreground text-xl">
        {giftCount === 1
          ? "Only one gift is recorded so far."
          : "No gift is recorded so far."}{" "}
        Record the gifts from the attendance list, then come back.
      </p>
    </div>
  );
}

function Finished({ handoutCount }: { handoutCount: number }) {
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <h1 className="text-5xl">Every gift has been handed out</h1>
      <p className="text-muted-foreground text-xl">
        {handoutCount} families received a gift. The record of draws has the
        full list.
      </p>
    </div>
  );
}

function WhoGoesFirst({ giftCount }: { giftCount: number }) {
  return (
    <section className="flex max-w-md flex-col gap-3">
      <h2 className="text-5xl">Who goes first?</h2>
      <p className="text-muted-foreground text-xl">
        The roulette picks the first family. After that, the family whose gift
        is drawn spins next.
      </p>
      <p className="text-muted-foreground">
        {giftCount} gifts are in. After this spin, gifts can no longer be
        recorded and check-ins can no longer be removed.
      </p>
    </section>
  );
}

function CalledFamily({ family }: { family: ExchangeFamily }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-2xl text-muted-foreground">
        Your turn! Come up for a gift
      </h2>
      <FamilyCard family={family} size="large" />
    </section>
  );
}

export function GiftExchangeStage({ exchange }: { exchange: GiftExchangeDto }) {
  const {
    spin,
    isDrawing,
    isRefreshing,
    errorMessage,
    spinForStarter,
    spinForGift,
    showResult,
    prepareNextSpin,
  } = useExchangeSpin();
  const { status, giftNumbers } = exchange;

  if (status === "needs-gifts") {
    return <NeedsGifts giftCount={giftNumbers.length} />;
  }
  if (status === "finished" && !spin) {
    return <Finished handoutCount={exchange.handouts.length} />;
  }

  const drawnGift = spin?.result.kind === "gift" ? spin.result.handout : null;
  const drawnStarter =
    spin?.result.kind === "starter" ? spin.result.family : null;
  // While the starter's wheel turns, nobody is called yet; showing the family would give the result away.
  const calledFamily = drawnStarter
    ? null
    : (drawnGift?.receiver ?? exchange.calledFamily);
  const isLastGift =
    drawnGift !== null &&
    drawnGift.giver.number === exchange.starter?.family.number;
  const nextNumber = drawnStarter?.number ?? drawnGift?.giver.number;
  const numbersWaiting =
    status === "not-started" ? giftNumbers : exchange.giftsInNextSpin;

  return (
    <div className="grid flex-1 items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <Roulette
        entries={spin?.numbersInSpin ?? numbersWaiting}
        result={drawnStarter?.number ?? drawnGift?.giver.number ?? null}
        onSettled={showResult}
        className="mx-auto max-h-[78vh]"
      />
      <div className="flex flex-col gap-7" aria-live="polite">
        <h1 className="sr-only">Gift exchange</h1>
        {spin?.isSettled ? (
          <>
            <Confetti />
            {drawnStarter ? <DrawnStarter family={drawnStarter} /> : null}
            {drawnGift ? <DrawnGift handout={drawnGift} /> : null}
            <Button
              size="xl"
              className="self-start"
              disabled={isRefreshing}
              onClick={prepareNextSpin}
            >
              {isLastGift ? "Finish the exchange" : `Call number ${nextNumber}`}
            </Button>
          </>
        ) : (
          <>
            {calledFamily ? (
              <CalledFamily family={calledFamily} />
            ) : (
              <WhoGoesFirst giftCount={giftNumbers.length} />
            )}
            <Button
              size="xl"
              className="h-20 self-start px-12 font-heading text-4xl"
              disabled={isDrawing}
              onClick={() =>
                calledFamily
                  ? spinForGift(calledFamily.number)
                  : spinForStarter()
              }
            >
              {isDrawing ? "Spinning…" : "Spin"}
            </Button>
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
