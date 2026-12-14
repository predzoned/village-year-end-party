import "server-only";
import { randomInt } from "node:crypto";

// randomInt throws away values that would favour low numbers, so every index has exactly the same chance (BR-GEN-1).
export function pickSecureIndex(count: number): number {
  return randomInt(count);
}
