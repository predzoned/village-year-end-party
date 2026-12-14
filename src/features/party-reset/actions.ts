"use server";

import "server-only";
import { assertStaffAreaIsUnlocked } from "@/features/staff-access";
import {
  type ClearPartyInput,
  clearPartyInputSchema,
} from "./contracts/party-reset-dto";
import { clearPartyData } from "./server";

export async function clearPartyDataAction(
  input: ClearPartyInput,
): Promise<void> {
  clearPartyInputSchema.parse(input);
  await assertStaffAreaIsUnlocked();
  await clearPartyData();
}
