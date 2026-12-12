import { useRouter } from "next/navigation";
import { useState } from "react";
import type {
  RaffleChangeResult,
  RaffleDrawDto,
} from "../contracts/raffle-dto";
import { drawWinner, setDrawAside } from "./queries";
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
  const [spinId, setSpinId] = useState(() => crypto.randomUUID());
  const [spin, setSpin] = useState<Spin | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function startSpin(prizeId: string): Promise<void> {
    setIsBusy(true);
    setErrorMessage(null);
    try {
      const result = await drawWinner({ prizeId, spinId });
      if (result.ok) {
        setSpin({ ...result, isSettled: false });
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
    setSpinId(crypto.randomUUID());
  }

  async function setAside(drawId: string): Promise<void> {
    setIsBusy(true);
    setErrorMessage(null);
    try {
      const result: RaffleChangeResult = await setDrawAside(drawId);
      if (result.ok) prepareNextSpin();
      else setErrorMessage(raffleRefusalMessage(result.error));
      router.refresh();
    } catch {
      setErrorMessage(RAFFLE_CONNECTION_PROBLEM);
    }
    setIsBusy(false);
  }

  return {
    spin,
    isBusy,
    errorMessage,
    startSpin,
    showResult,
    prepareNextSpin,
    setAside,
  };
}
