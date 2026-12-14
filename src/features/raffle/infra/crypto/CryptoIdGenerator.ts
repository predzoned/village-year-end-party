import "server-only";
import { randomUUID } from "node:crypto";
import type { IIdGenerator } from "../../domain/IIdGenerator";

export class CryptoIdGenerator implements IIdGenerator {
  next(): string {
    return randomUUID();
  }
}
