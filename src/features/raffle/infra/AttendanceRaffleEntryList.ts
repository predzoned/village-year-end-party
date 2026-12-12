import "server-only";
import { closeRemovals, listFamilies } from "@/features/attendance";
import { raffleFamilySchema } from "../contracts/raffle-dto";
import type {
  IRaffleEntryList,
  RaffleEntrant,
} from "../domain/raffle-entry-list";

export class AttendanceRaffleEntryList implements IRaffleEntryList {
  async listFamilies(): Promise<RaffleEntrant[]> {
    const families = await listFamilies();
    return families.map((family) => ({
      ...raffleFamilySchema.parse(family),
      broughtGift: family.gift === "brought",
    }));
  }

  closeRemovals(): Promise<void> {
    return closeRemovals();
  }
}
