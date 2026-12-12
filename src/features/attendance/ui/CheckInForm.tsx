"use client";

import { type FormEvent, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/kernel/ui/alert";
import { Button } from "@/kernel/ui/button";
import {
  type FamilyDetails,
  type FamilyDto,
  familyDetailsSchema,
  type SameAddressFamily,
} from "../contracts/family-dto";
import { ErrorMessage } from "./ErrorMessage";
import { FamilyDetailsFields } from "./FamilyDetailsFields";
import { checkInFamily } from "./queries";

type SharedAddressWarning = {
  details: FamilyDetails;
  families: SameAddressFamily[];
};

type CheckInFormProps = {
  onCheckedIn: (checkIn: { family: FamilyDto; pass: string }) => void;
};

export function CheckInForm({ onCheckedIn }: CheckInFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warning, setWarning] = useState<SharedAddressWarning | null>(null);

  async function checkIn(
    details: FamilyDetails,
    isSharedAddressConfirmed: boolean,
  ) {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const result = await checkInFamily({
        ...details,
        isSharedAddressConfirmed,
      });
      if (result.ok) onCheckedIn(result);
      else setWarning({ details, families: result.families });
    } catch {
      setErrorMessage("That was not saved. Press Check in again.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = familyDetailsSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    if (!details.success) {
      setErrorMessage(details.error.issues[0]?.message ?? "Check the form.");
      return;
    }
    checkIn(details.data, false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={() => setWarning(null)}
      className="flex flex-col gap-6"
    >
      <FamilyDetailsFields shouldFocusFirst />
      <ErrorMessage message={errorMessage} />
      {warning ? (
        <Alert className="gap-2 border-2 border-gold bg-accent p-5 text-accent-foreground">
          <AlertTitle className="text-lg">
            Someone already checked in from this address
          </AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-4 text-accent-foreground text-base">
            <ul>
              {warning.families.map((family) => (
                <li key={family.number}>
                  #{family.number} {family.name}
                </li>
              ))}
            </ul>
            <p>
              If that is you, you are done. If you are a different family at the
              same address, continue.
            </p>
            <Button
              type="button"
              size="xl"
              disabled={isSaving}
              onClick={() => checkIn(warning.details, true)}
            >
              We are a different family, check us in
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <Button type="submit" size="xl" disabled={isSaving}>
          {isSaving ? "Checking in…" : "Check in"}
        </Button>
      )}
    </form>
  );
}
