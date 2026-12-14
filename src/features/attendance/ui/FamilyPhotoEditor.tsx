"use client";

import { useState } from "react";
import { Button } from "@/kernel/ui/button";
import { Choice, ChoiceDescription, ChoiceTitle } from "@/kernel/ui/choice";
import type { FamilyDto } from "../contracts/family-dto";
import { CameraPanel } from "./CameraPanel";
import { ErrorMessage } from "./ErrorMessage";
import { recordPhotoDecision, saveFamilyPhoto } from "./queries";
import { useFamilyChange } from "./useFamilyChange";

type FamilyPhotoEditorProps = {
  family: FamilyDto;
  pass?: string;
  onChanged: (family: FamilyDto) => void;
};

export function FamilyPhotoEditor({
  family,
  pass,
  onChanged,
}: FamilyPhotoEditorProps) {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraAttempt, setCameraAttempt] = useState(1);
  const decision = useFamilyChange(onChanged);
  const photo = useFamilyChange((changedFamily) => {
    setIsCameraOpen(false);
    onChanged(changedFamily);
  });
  const target = { number: family.number, pass };

  async function agreeAndOpenCamera() {
    await decision.save(async () => {
      const result = await recordPhotoDecision({
        ...target,
        decision: "agreed",
      });
      if (result.ok) setIsCameraOpen(true);
      return result;
    });
  }

  if (isCameraOpen) {
    return (
      <div className="flex flex-col gap-4">
        <CameraPanel
          key={cameraAttempt}
          isSaving={photo.isSaving}
          onAccept={(jpegDataUrl) =>
            photo.save(() => saveFamilyPhoto({ ...target, jpegDataUrl }))
          }
          onRetryCamera={() => setCameraAttempt((attempt) => attempt + 1)}
        />
        <ErrorMessage message={photo.errorMessage} />
        <Button
          variant="link"
          className="self-start px-0"
          onClick={() => setIsCameraOpen(false)}
        >
          Close the camera
        </Button>
      </div>
    );
  }

  return (
    <div className="flex max-w-xl flex-col gap-3">
      <p className="text-lg">
        An adult of the family answers: may we take your photo and show it on
        this screen if your number is drawn? This also covers any children in
        the photo.
      </p>
      <Choice disabled={decision.isSaving} onClick={agreeAndOpenCamera}>
        <ChoiceTitle>
          {family.photo === "taken"
            ? "Yes, we agree to a new photo"
            : "Yes, we agree"}
        </ChoiceTitle>
        <ChoiceDescription>
          I am an adult of this family. Open the camera.
        </ChoiceDescription>
      </Choice>
      <Choice
        isChosen={family.photo === "declined"}
        disabled={decision.isSaving}
        onClick={() =>
          decision.save(() =>
            recordPhotoDecision({ ...target, decision: "declined" }),
          )
        }
      >
        <ChoiceTitle>
          {family.photo === "taken" ? "Delete our photo" : "No photo, please"}
        </ChoiceTitle>
        <ChoiceDescription>
          Only your number and name are shown. Your chances in the draws stay
          the same.
        </ChoiceDescription>
      </Choice>
      <ErrorMessage message={decision.errorMessage} />
    </div>
  );
}
