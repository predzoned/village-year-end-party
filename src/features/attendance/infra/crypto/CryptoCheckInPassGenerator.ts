import "server-only";
import { randomUUID } from "node:crypto";
import type { ICheckInPassGenerator } from "../../domain/ICheckInPassGenerator";

export class CryptoCheckInPassGenerator implements ICheckInPassGenerator {
  next(): string {
    return randomUUID();
  }
}
