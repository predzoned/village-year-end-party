"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/kernel/ui/button";
import type { FamilyDto } from "../contracts/family-dto";
import { ErrorMessage } from "./ErrorMessage";
import { CONNECTION_PROBLEM, refusalMessage } from "./family-labels";
import { removeFamily } from "./queries";

type RemoveFamilyButtonProps = {
  family: FamilyDto;
  areRemovalsClosed: boolean;
};

export function RemoveFamilyButton({
  family,
  areRemovalsClosed,
}: RemoveFamilyButtonProps) {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function remove() {
    try {
      const result = await removeFamily(family.number);
      if (result.ok) router.push("/attendance");
      else setErrorMessage(refusalMessage(result.error));
    } catch {
      setErrorMessage(CONNECTION_PROBLEM);
    }
  }

  if (areRemovalsClosed) {
    return (
      <p className="text-muted-foreground">
        {refusalMessage("removals-closed")}
      </p>
    );
  }

  return (
    <div className="flex flex-col items-start gap-3">
      {isConfirming ? (
        <>
          <p>
            Remove #{family.number} {family.name} and its photo? The number{" "}
            {family.number} will not be used again.
          </p>
          <div className="flex gap-3">
            <Button size="lg" variant="destructive" onClick={remove}>
              Remove this check-in
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setIsConfirming(false)}
            >
              Keep it
            </Button>
          </div>
        </>
      ) : (
        <Button
          size="lg"
          variant="destructive"
          onClick={() => setIsConfirming(true)}
        >
          Remove this check-in…
        </Button>
      )}
      <ErrorMessage message={errorMessage} />
    </div>
  );
}
