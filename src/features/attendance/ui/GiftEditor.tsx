"use client";

import { Choice, ChoiceDescription, ChoiceTitle } from "@/kernel/ui/choice";
import type { FamilyDto } from "../contracts/family-dto";
import { ErrorMessage } from "./ErrorMessage";
import { refusalMessage } from "./family-labels";
import { recordGift } from "./queries";
import { useFamilyChange } from "./useFamilyChange";

type GiftEditorProps = {
  family: FamilyDto;
  pass?: string;
  areGiftsClosed?: boolean;
  onChanged: (family: FamilyDto) => void;
};

export function GiftEditor({
  family,
  pass,
  areGiftsClosed = false,
  onChanged,
}: GiftEditorProps) {
  const { isSaving, errorMessage, save } = useFamilyChange(onChanged);
  const isDisabled = isSaving || areGiftsClosed;

  function choose(gift: "brought" | "none") {
    return save(() => recordGift({ number: family.number, pass, gift }));
  }

  return (
    <div className="flex max-w-xl flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <Choice
          isChosen={family.gift === "brought"}
          disabled={isDisabled}
          onClick={() => choose("brought")}
        >
          <ChoiceTitle>Brought a gift</ChoiceTitle>
          <ChoiceDescription>
            Joins the exchange and the raffle.
          </ChoiceDescription>
        </Choice>
        <Choice
          isChosen={family.gift === "none"}
          disabled={isDisabled}
          onClick={() => choose("none")}
        >
          <ChoiceTitle>No gift</ChoiceTitle>
          <ChoiceDescription>Joins the party only.</ChoiceDescription>
        </Choice>
      </div>
      {family.gift === "brought" ? (
        <p className="flex items-center gap-4 rounded-xl bg-accent px-5 py-3 text-accent-foreground text-lg">
          Write this number on the gift:
          <strong className="font-heading text-5xl">{family.number}</strong>
        </p>
      ) : null}
      {areGiftsClosed ? (
        <p className="text-muted-foreground">
          {refusalMessage("gifts-closed")}
        </p>
      ) : null}
      <ErrorMessage message={errorMessage} />
    </div>
  );
}
