"use client";

import { useRouter } from "next/navigation";
import type { FamilyDto } from "../contracts/family-dto";
import { CorrectDetailsForm } from "./CorrectDetailsForm";
import { FamilyCard } from "./FamilyCard";
import { FamilyPhotoEditor } from "./FamilyPhotoEditor";
import { GiftEditor } from "./GiftEditor";
import { RemoveFamilyButton } from "./RemoveFamilyButton";

type FamilyEditorPanelProps = {
  family: FamilyDto;
  areGiftsClosed: boolean;
  areRemovalsClosed: boolean;
};

export function FamilyEditorPanel({
  family,
  areGiftsClosed,
  areRemovalsClosed,
}: FamilyEditorPanelProps) {
  const router = useRouter();
  const refresh = () => router.refresh();

  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-2">
      <section className="flex flex-col gap-5">
        <FamilyCard family={family} size="large" />
        <h2 className="text-2xl">Photo</h2>
        <FamilyPhotoEditor family={family} onChanged={refresh} />
      </section>
      <div className="flex flex-col gap-10">
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl">Gift</h2>
          <GiftEditor
            family={family}
            areGiftsClosed={areGiftsClosed}
            onChanged={refresh}
          />
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl">Correct a mistake</h2>
          <CorrectDetailsForm family={family} onChanged={refresh} />
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl">Remove</h2>
          <RemoveFamilyButton
            family={family}
            areRemovalsClosed={areRemovalsClosed}
          />
        </section>
      </div>
    </div>
  );
}
