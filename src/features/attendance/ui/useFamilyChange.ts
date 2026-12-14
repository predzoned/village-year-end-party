import { useState } from "react";
import type { FamilyDto, FamilyResult } from "../contracts/family-dto";
import { CONNECTION_PROBLEM, refusalMessage } from "./family-labels";

export function useFamilyChange(onChanged: (family: FamilyDto) => void) {
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function save(change: () => Promise<FamilyResult>): Promise<void> {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const result = await change();
      if (result.ok) onChanged(result.family);
      else setErrorMessage(refusalMessage(result.error));
    } catch {
      setErrorMessage(CONNECTION_PROBLEM);
    } finally {
      setIsSaving(false);
    }
  }

  return { isSaving, errorMessage, save };
}
