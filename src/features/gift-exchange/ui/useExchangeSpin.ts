import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type {
  ExchangeFamily,
  GiftDrawRefusal,
  GiftHandoutDto,
} from "../contracts/gift-exchange-dto";
import { drawGift, drawStarter } from "./queries";

const REFUSAL_MESSAGES: Record<GiftDrawRefusal, string> = {
  "needs-two-gifts": "At least two gifts are needed to start the exchange.",
  "no-starter-yet": "Spin for the first family before drawing a gift.",
  "exchange-finished": "Every gift has already been handed out.",
  "family-not-called":
    "Another family is being called now. The screen was updated.",
};
const SPIN_PROBLEM =
  "The spin did not go through. Press the button again; if a result was already drawn, you get that same one.";

type DrawnResult =
  | { kind: "starter"; family: ExchangeFamily }
  | { kind: "gift"; handout: GiftHandoutDto };

type Spin = {
  result: DrawnResult;
  numbersInSpin: number[];
  isSettled: boolean;
};

type SpinAnswer =
  | { ok: true; result: DrawnResult; numbersInSpin: number[] }
  | { ok: false; error: GiftDrawRefusal };

async function askForStarter(): Promise<SpinAnswer> {
  const answer = await drawStarter();
  if (!answer.ok) return answer;
  const { starter, numbersInSpin } = answer;
  return {
    ok: true,
    result: { kind: "starter", family: starter.family },
    numbersInSpin,
  };
}

async function askForGift(receiverNumber: number): Promise<SpinAnswer> {
  const answer = await drawGift({ receiverNumber });
  if (!answer.ok) return answer;
  const { handout, giftsInSpin } = answer;
  return {
    ok: true,
    result: { kind: "gift", handout },
    numbersInSpin: giftsInSpin,
  };
}

export function useExchangeSpin() {
  const router = useRouter();
  const [spin, setSpin] = useState<Spin | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isRefreshing, startRefresh] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function startSpin(ask: () => Promise<SpinAnswer>): Promise<void> {
    setIsDrawing(true);
    setErrorMessage(null);
    try {
      const answer = await ask();
      if (answer.ok) {
        setSpin({ ...answer, isSettled: false });
        return;
      }
      setErrorMessage(REFUSAL_MESSAGES[answer.error]);
      router.refresh();
    } catch {
      setErrorMessage(SPIN_PROBLEM);
    }
    setIsDrawing(false);
  }

  function showResult(): void {
    setSpin((current) => current && { ...current, isSettled: true });
    setIsDrawing(false);
    startRefresh(() => router.refresh());
  }

  return {
    spin,
    isDrawing,
    isRefreshing,
    errorMessage,
    spinForStarter: () => startSpin(askForStarter),
    spinForGift: (receiverNumber: number) =>
      startSpin(() => askForGift(receiverNumber)),
    showResult,
    prepareNextSpin: () => setSpin(null),
  };
}
