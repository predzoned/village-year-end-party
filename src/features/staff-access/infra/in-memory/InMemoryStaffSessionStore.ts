import "server-only";
import type { IStaffSessionStore } from "../../domain/IStaffSessionStore";

export class InMemoryStaffSessionStore implements IStaffSessionStore {
  private readonly expiryByToken = new Map<string, Date>();

  async open(token: string, expiresAt: Date): Promise<void> {
    this.expiryByToken.set(token, expiresAt);
  }

  async isOpen(token: string, now: Date): Promise<boolean> {
    const expiresAt = this.expiryByToken.get(token);
    return expiresAt !== undefined && now < expiresAt;
  }

  async close(token: string): Promise<void> {
    this.expiryByToken.delete(token);
  }

  async closeExpired(now: Date): Promise<void> {
    for (const [token, expiresAt] of this.expiryByToken) {
      if (expiresAt <= now) this.expiryByToken.delete(token);
    }
  }
}
