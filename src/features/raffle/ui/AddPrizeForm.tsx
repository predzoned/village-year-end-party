"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/kernel/ui/button";
import { Input } from "@/kernel/ui/input";
import { Label } from "@/kernel/ui/label";
import { addPrizeInputSchema } from "../contracts/raffle-dto";
import { addPrize } from "./queries";
import { RAFFLE_CONNECTION_PROBLEM } from "./raffle-messages";

export function AddPrizeForm() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const prize = addPrizeInputSchema.safeParse(
      Object.fromEntries(new FormData(form)),
    );
    if (!prize.success) {
      setErrorMessage(prize.error.issues[0]?.message ?? "Check the form.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);
    try {
      await addPrize(prize.data);
      form.reset();
      form.querySelector("input")?.focus();
      router.refresh();
    } catch {
      setErrorMessage(RAFFLE_CONNECTION_PROBLEM);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-[1fr_7rem] gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="prize-name">Prize</Label>
          <Input
            id="prize-name"
            name="name"
            autoComplete="off"
            placeholder="Rice cooker"
            className="h-11 bg-card md:text-base"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="prize-quantity">How many</Label>
          <Input
            id="prize-quantity"
            name="quantity"
            type="number"
            min={1}
            defaultValue={1}
            className="h-11 bg-card md:text-base"
          />
        </div>
      </div>
      {errorMessage ? (
        <p role="alert" className="font-medium text-destructive">
          {errorMessage}
        </p>
      ) : null}
      <Button
        type="submit"
        size="xl"
        className="self-start"
        disabled={isSaving}
      >
        Add prize
      </Button>
    </form>
  );
}
