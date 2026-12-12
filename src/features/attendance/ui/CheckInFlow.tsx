"use client";

import { useState } from "react";
import { Button } from "@/kernel/ui/button";
import type { FamilyDto } from "../contracts/family-dto";
import { CheckInForm } from "./CheckInForm";
import { FamilyPhotoEditor } from "./FamilyPhotoEditor";
import { familyTitle } from "./family-labels";
import { GiftEditor } from "./GiftEditor";
import { finishCheckIn } from "./queries";

type CheckInProgress =
  | { step: "details" }
  | { step: "photo" | "gift"; family: FamilyDto; pass: string };

export function CheckInFlow() {
  const [progress, setProgress] = useState<CheckInProgress>({
    step: "details",
  });

  if (progress.step === "details") {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-5xl">Check in your family</h1>
        <CheckInForm
          onCheckedIn={({ family, pass }) =>
            setProgress({ step: "photo", family, pass })
          }
        />
      </div>
    );
  }

  const { family, pass, step } = progress;

  async function finish() {
    // If this fails the pass simply stays unused; the family is already saved, so the next one must not wait.
    await finishCheckIn({ number: family.number, pass }).catch(() => null);
    setProgress({ step: "details" });
  }

  return (
    <div className="flex flex-col gap-7">
      <div>
        <p className="font-heading text-8xl text-berry leading-none">
          #{family.number}
        </p>
        <h1 className="mt-2 text-balance text-3xl">{familyTitle(family)}</h1>
      </div>
      {step === "photo" ? (
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl">Family photo</h2>
          <FamilyPhotoEditor
            family={family}
            pass={pass}
            onChanged={(changedFamily) =>
              setProgress({
                step: changedFamily.photo === "missing" ? "photo" : "gift",
                family: changedFamily,
                pass,
              })
            }
          />
          <Button
            variant="link"
            className="self-start px-0 text-base"
            onClick={() => setProgress({ step: "gift", family, pass })}
          >
            Take the photo later
          </Button>
        </section>
      ) : (
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl">Booth staff: did they bring a gift?</h2>
          <GiftEditor
            family={family}
            pass={pass}
            onChanged={(changedFamily) =>
              setProgress({ step: "gift", family: changedFamily, pass })
            }
          />
          <div className="mt-2 flex items-center gap-4">
            <Button size="xl" onClick={finish}>
              Done, next family
            </Button>
            <Button
              variant="link"
              className="text-base"
              onClick={() => setProgress({ step: "photo", family, pass })}
            >
              Back to the photo
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
