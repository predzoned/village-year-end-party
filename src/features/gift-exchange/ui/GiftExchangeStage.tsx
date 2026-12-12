"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FamilyCard } from "@/features/attendance/ui";
import { Button } from "@/kernel/ui/button";
import { Confetti } from "@/kernel/ui/confetti";
import { Roulette } from "@/kernel/ui/roulette";
import type {
  ExchangeFamily,
  GiftDrawRefusal,
  GiftExchangeDto,
  GiftHandoutDto,
} from "../contracts/gift-exchange-dto";
import { drawGift } from "./queries";

const REFUSAL_MESSAGES: Record<GiftDrawRefusal, string> = {
  "needs-two-gifts": "At least two gifts are needed to start the exchange.",
  "exchange-finished": "Every gift has already been handed out.",
  "family-not-called":
    "Another family is being called now. The screen was updated.",
};
const SPIN_PROBLEM =
  "The spin did not go through. Press the button again; if a gift was already drawn, you get that same result.";

type Spin = {
  handout: GiftHandoutDto;
  giftsInSpin: number[];
  isSettled: boolean;
};

function CalledFamily({ family }: { family: ExchangeFamily }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-2xl text-muted-foreground">
        Come up and receive a gift
      </h2>
      <FamilyCard family={family} size="large" />
    </section>
  );
}

function DrawnGift({ handout }: { handout: GiftHandoutDto }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-5xl text-gold">
        Gift number {handout.giver.number}!
      </h2>
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground text-xl">This gift is from</p>
        <FamilyCard family={handout.giver} size="large" />
      </div>
      <p className="text-balance text-2xl">
        It goes to #{handout.receiver.number} {handout.receiver.name}.
      </p>
    </section>
  );
}

export function GiftExchangeStage({ exchange }: { exchange: GiftExchangeDto }) {
  const router = useRouter();
  const [isDrawing, setIsDrawing] = useState(false);
  const [spin, setSpin] = useState<Spin | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { calledFamily } = exchange;

  async function spinFor(receiverNumber: number) {
    setIsDrawing(true);
    setErrorMessage(null);
    try {
      const result = await drawGift({ receiverNumber });
      if (result.ok) {
        setSpin({ ...result, isSettled: false });
        return;
      }
      setErrorMessage(REFUSAL_MESSAGES[result.error]);
      router.refresh();
    } catch {
      setErrorMessage(SPIN_PROBLEM);
    }
    setIsDrawing(false);
  }

  function showResult() {
    setSpin((current) => current && { ...current, isSettled: true });
    setIsDrawing(false);
    router.refresh();
  }

  if (exchange.status === "needs-gifts") {
    return (
      <div className="flex max-w-2xl flex-col gap-4">
        <h1 className="text-5xl">The exchange needs two gifts to start</h1>
        <p className="text-muted-foreground text-xl">
          {exchange.giftCount === 1
            ? "Only one gift is recorded so far."
            : "No gift is recorded so far."}{" "}
          Record the gifts from the attendance list, then come back.
        </p>
      </div>
    );
  }

  if (!spin && !calledFamily) {
    return (
      <div className="flex max-w-2xl flex-col gap-4">
        <h1 className="text-5xl">Every gift has been handed out</h1>
        <p className="text-muted-foreground text-xl">
          {exchange.handouts.length} families received a gift. The record of
          draws has the full list.
        </p>
      </div>
    );
  }

  const shownFamily = spin ? spin.handout.receiver : calledFamily;

  return (
    <div className="grid flex-1 items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <Roulette
        entries={spin?.giftsInSpin ?? exchange.giftsInNextSpin}
        result={spin?.handout.giver.number ?? null}
        onSettled={showResult}
        className="mx-auto max-h-[78vh]"
      />
      <div className="flex flex-col gap-7" aria-live="polite">
        <h1 className="sr-only">Gift exchange</h1>
        {spin?.isSettled ? (
          <>
            <Confetti />
            <DrawnGift handout={spin.handout} />
            <Button
              size="xl"
              className="self-start"
              onClick={() => setSpin(null)}
            >
              {calledFamily ? "Call the next family" : "Finish the exchange"}
            </Button>
          </>
        ) : (
          <>
            {shownFamily ? <CalledFamily family={shownFamily} /> : null}
            {shownFamily ? (
              <Button
                size="xl"
                className="h-20 self-start px-12 font-heading text-4xl"
                disabled={isDrawing}
                onClick={() => spinFor(shownFamily.number)}
              >
                {isDrawing ? "Spinning…" : "Spin"}
              </Button>
            ) : null}
            {exchange.status === "not-started" && !spin ? (
              <p className="max-w-md text-muted-foreground">
                {exchange.giftCount} gifts are in. After the first spin, gifts
                can no longer be recorded and check-ins can no longer be
                removed.
              </p>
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
