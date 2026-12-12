import { useRouter } from "next/navigation";
import { useState } from "react";
import type { DrawWinnerResult, RaffleDrawDto } from "../contracts/raffle-dto";
import { drawWinner, redrawWinner } from "./queries";
import {
  RAFFLE_CONNECTION_PROBLEM,
  raffleRefusalMessage,
} from "./raffle-messages";

type Spin = {
  draw: RaffleDrawDto;
  entriesInSpin: number[];
  isSettled: boolean;
};

export function useRaffleSpin() {
  const router = useRouter();
  // Replaced only after a spin went through, so pressing again after a lost connection repeats the same spin.
  const [nextSpinId, setNextSpinId] = useState(() => crypto.randomUUID());
  const [spin, setSpin] = useState<Spin | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function startSpin(
    ask: () => Promise<DrawWinnerResult>,
  ): Promise<void> {
    setIsBusy(true);
    setErrorMessage(null);
    try {
      const result = await ask();
      if (result.ok) {
        setSpin({ ...result, isSettled: false });
        setNextSpinId(crypto.randomUUID());
        return;
      }
      setErrorMessage(raffleRefusalMessage(result.error));
      router.refresh();
    } catch {
      setErrorMessage(RAFFLE_CONNECTION_PROBLEM);
    }
    setIsBusy(false);
  }

  function showResult(): void {
    setSpin((current) => current && { ...current, isSettled: true });
    setIsBusy(false);
    router.refresh();
  }

  function prepareNextSpin(): void {
    setSpin(null);
    setErrorMessage(null);
  }

  return {
    spin,
    isBusy,
    errorMessage,
    spinForPrize: (prizeId: string) =>
      startSpin(() => drawWinner({ prizeId, spinId: nextSpinId })),
    spinAgain: (drawId: string) =>
      startSpin(() => redrawWinner({ drawId, spinId: nextSpinId })),
    showResult,
    prepareNextSpin,
  };
}
