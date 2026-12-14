"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/kernel/ui/button";
import { type FamilyDto, familyDetailsSchema } from "../contracts/family-dto";
import { ErrorMessage } from "./ErrorMessage";
import { FamilyDetailsFields } from "./FamilyDetailsFields";
import { correctFamilyDetails } from "./queries";
import { useFamilyChange } from "./useFamilyChange";

type CorrectDetailsFormProps = {
  family: FamilyDto;
  onChanged: (family: FamilyDto) => void;
};

export function CorrectDetailsForm({
  family,
  onChanged,
}: CorrectDetailsFormProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { isSaving, errorMessage, save } = useFamilyChange((changedFamily) => {
    setIsSaved(true);
    onChanged(changedFamily);
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = familyDetailsSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    setFormError(details.error?.issues[0]?.message ?? null);
    if (!details.success) return;
    save(() =>
      correctFamilyDetails({ number: family.number, ...details.data }),
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={() => setIsSaved(false)}
      className="flex max-w-xl flex-col gap-4"
    >
      <FamilyDetailsFields defaultDetails={family} />
      <ErrorMessage message={formError ?? errorMessage} />
      <div className="flex items-center gap-4">
        <Button type="submit" size="xl" disabled={isSaving}>
          Save changes
        </Button>
        <p role="status" className="text-muted-foreground">
          {isSaved ? "Changes saved" : null}
        </p>
      </div>
    </form>
  );
}
