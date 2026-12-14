import "server-only";
import { pickSecureIndex } from "@/kernel/server/random/secure-random";
import type { IRandomPicker } from "../../domain/IRandomPicker";

export class CryptoRandomPicker implements IRandomPicker {
  pickIndex(count: number): number {
    return pickSecureIndex(count);
  }
}
