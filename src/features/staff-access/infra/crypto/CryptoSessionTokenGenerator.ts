import "server-only";
import { randomBytes } from "node:crypto";
import type { ISessionTokenGenerator } from "../../domain/ISessionTokenGenerator";

const TOKEN_BYTES = 32;

export class CryptoSessionTokenGenerator implements ISessionTokenGenerator {
  next(): string {
    return randomBytes(TOKEN_BYTES).toString("hex");
  }
}
