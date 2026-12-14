import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { IPinHasher } from "../../domain/IPinHasher";

const KEY_LENGTH = 32;
const SALT_LENGTH = 16;
const deriveKey = promisify<string, Buffer, number, Buffer>(scrypt);

export class ScryptPinHasher implements IPinHasher {
  async hash(pin: string): Promise<string> {
    const salt = randomBytes(SALT_LENGTH);
    const key = await deriveKey(pin, salt, KEY_LENGTH);
    return `${salt.toString("hex")}:${key.toString("hex")}`;
  }

  async matches(pin: string, pinHash: string): Promise<boolean> {
    const [saltHex, keyHex] = pinHash.split(":");
    const key = await deriveKey(pin, Buffer.from(saltHex, "hex"), KEY_LENGTH);
    return timingSafeEqual(key, Buffer.from(keyHex, "hex"));
  }
}
