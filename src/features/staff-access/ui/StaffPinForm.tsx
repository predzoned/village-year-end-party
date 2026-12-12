"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/kernel/ui/button";
import { Input } from "@/kernel/ui/input";
import { Label } from "@/kernel/ui/label";
import {
  type SetUpPinResult,
  staffPinSchema,
  type UnlockResult,
} from "../contracts/staff-access-dto";
import { setUpStaffPin, unlockStaffArea } from "./queries";

type PinRefusal =
  | Extract<SetUpPinResult, { ok: false }>["error"]
  | Extract<UnlockResult, { ok: false }>["error"];

const REFUSAL_MESSAGES: Record<PinRefusal, string> = {
  "pin-already-set": "A PIN is already set. Reload this page and enter it.",
  "no-pin-yet": "No PIN is set yet. Reload this page to set one.",
  "wrong-pin": "That PIN is not right. Try again.",
  "too-many-tries": "Too many wrong tries. Wait one minute, then try again.",
};

const FIRST_STAFF_PAGE = "/attendance";

export function StaffPinForm({ isFirstTime }: { isFirstTime: boolean }) {
  const [isChecking, setIsChecking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const entered = new FormData(form);
    const pin = staffPinSchema.safeParse(entered.get("pin"));
    if (!pin.success) {
      setErrorMessage(pin.error.issues[0]?.message ?? "Check the PIN.");
      return;
    }
    if (isFirstTime && entered.get("repeated-pin") !== pin.data) {
      setErrorMessage("The two PINs are different. Type them again.");
      return;
    }

    setIsChecking(true);
    setErrorMessage(null);
    try {
      const result = await (isFirstTime
        ? setUpStaffPin(pin.data)
        : unlockStaffArea(pin.data));
      if (result.ok) {
        // A full page load, so nothing kept from before the unlock is shown.
        window.location.assign(FIRST_STAFF_PAGE);
        return;
      }
      form.reset();
      setErrorMessage(REFUSAL_MESSAGES[result.error]);
    } catch {
      setErrorMessage("The PIN could not be checked. Try again.");
    }
    setIsChecking(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="pin" className="text-lg">
          {isFirstTime ? "New PIN, 4 to 8 digits" : "Staff PIN"}
        </Label>
        <Input
          id="pin"
          name="pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          className="h-14 bg-card px-4 text-2xl tracking-widest md:text-2xl"
        />
      </div>
      {isFirstTime ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="repeated-pin" className="text-lg">
            The same PIN again
          </Label>
          <Input
            id="repeated-pin"
            name="repeated-pin"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            className="h-14 bg-card px-4 text-2xl tracking-widest md:text-2xl"
          />
        </div>
      ) : null}
      {errorMessage ? (
        <p role="alert" className="font-medium text-destructive">
          {errorMessage}
        </p>
      ) : null}
      <Button type="submit" size="xl" disabled={isChecking}>
        {isFirstTime ? "Set this PIN" : "Open the staff area"}
      </Button>
    </form>
  );
}
