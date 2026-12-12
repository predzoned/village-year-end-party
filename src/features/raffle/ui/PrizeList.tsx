"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/kernel/ui/button";
import type { PrizeDto } from "../contracts/raffle-dto";
import { removePrize } from "./queries";
import {
  RAFFLE_CONNECTION_PROBLEM,
  raffleRefusalMessage,
} from "./raffle-messages";

export function PrizeList({ prizes }: { prizes: PrizeDto[] }) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function remove(prizeId: string) {
    setErrorMessage(null);
    try {
      const result = await removePrize(prizeId);
      if (!result.ok) setErrorMessage(raffleRefusalMessage(result.error));
      router.refresh();
    } catch {
      setErrorMessage(RAFFLE_CONNECTION_PROBLEM);
    }
  }

  if (prizes.length === 0) {
    return (
      <p className="text-lg text-muted-foreground">
        No prizes yet. Add the first one.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
        {prizes.map((prize) => (
          <li key={prize.id} className="flex items-center gap-4 px-5 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-lg">{prize.name}</p>
              <p className="text-muted-foreground">
                {prize.leftToDraw} of {prize.quantity} left to draw
              </p>
            </div>
            {prize.hasWinner ? (
              <p className="text-muted-foreground">Has a winner</p>
            ) : (
              <Button
                variant="destructive"
                aria-label={`Remove ${prize.name}`}
                onClick={() => remove(prize.id)}
              >
                Remove
              </Button>
            )}
          </li>
        ))}
      </ul>
      {errorMessage ? (
        <p role="alert" className="font-medium text-destructive">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
