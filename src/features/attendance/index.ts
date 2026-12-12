// Server-safe exports for other slices. Reach this slice through here (via a port + adapter), never through its internals.
export type { FamilyDto } from "./contracts/family-dto";
export {
  clearAttendance,
  closeGifts,
  closeRemovals,
  listFamilies,
} from "./server";
