import "server-only";
import { runExclusively } from "@/kernel/server/db/session";
import { PartyResetService } from "./application/PartyResetService";
import { SlicePartyRecords } from "./infra/SlicePartyRecords";

const service = new PartyResetService(new SlicePartyRecords());

export function clearPartyData(): Promise<void> {
  return runExclusively(() => service.clearEverything());
}
