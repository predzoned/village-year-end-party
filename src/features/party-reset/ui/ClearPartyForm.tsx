"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/kernel/ui/button";
import { Input } from "@/kernel/ui/input";
import { Label } from "@/kernel/ui/label";
import {
  CONFIRMATION_WORD,
  clearPartyInputSchema,
} from "../contracts/party-reset-dto";
import { clearPartyData } from "./queries";

export function ClearPartyForm() {
  const router = useRouter();
  const [isClearing, setIsClearing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const confirmation = clearPartyInputSchema.safeParse(
      Object.fromEntries(new FormData(form)),
    );
    if (!confirmation.success) {
      setMessage(`Type ${CONFIRMATION_WORD} in capital letters to confirm.`);
      return;
    }

    setIsClearing(true);
    try {
      await clearPartyData(confirmation.data);
      form.reset();
      setMessage("Everything was cleared. The next family will be number 1.");
      router.refresh();
    } catch {
      setMessage("Nothing was cleared. Enter the staff PIN again, then retry.");
    } finally {
      setIsClearing(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col items-start gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="confirmation">
          Type {CONFIRMATION_WORD} to confirm
        </Label>
        <Input
          id="confirmation"
          name="confirmation"
          autoComplete="off"
          className="h-11 w-60 bg-card md:text-base"
        />
      </div>
      <Button
        type="submit"
        size="xl"
        variant="destructive"
        disabled={isClearing}
      >
        {isClearing ? "Clearing…" : "Clear all party data"}
      </Button>
      <p role="status" className="font-medium">
        {message}
      </p>
    </form>
  );
}
