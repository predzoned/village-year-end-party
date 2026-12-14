import type {
  SetUpPinResult,
  StaffAccessStatus,
  UnlockResult,
} from "../contracts/staff-access-dto";
import type { IPinHasher } from "../domain/IPinHasher";
import type { ISessionTokenGenerator } from "../domain/ISessionTokenGenerator";
import type { IStaffPinRepository } from "../domain/IStaffPinRepository";
import type { IStaffSessionStore } from "../domain/IStaffSessionStore";
import { StaffPin } from "../domain/StaffPin";

const SESSION_DURATION_MS = 12 * 60 * 60 * 1000;

type Opened = { ok: true; token: string };

type StaffAccessServiceDependencies = {
  pins: IStaffPinRepository;
  sessions: IStaffSessionStore;
  hasher: IPinHasher;
  tokens: ISessionTokenGenerator;
  now: () => Date;
};

export class StaffAccessService {
  constructor(private readonly deps: StaffAccessServiceDependencies) {}

  async getStatus(token: string | null): Promise<StaffAccessStatus> {
    if (await this.isUnlocked(token)) return "unlocked";
    return (await this.deps.pins.find()) ? "locked" : "no-pin-yet";
  }

  async isUnlocked(token: string | null): Promise<boolean> {
    return token !== null && this.deps.sessions.isOpen(token, this.deps.now());
  }

  async setUpPin(
    pin: string,
  ): Promise<Opened | Exclude<SetUpPinResult, { ok: true }>> {
    if (await this.deps.pins.find()) {
      return { ok: false, error: "pin-already-set" };
    }
    await this.deps.pins.save(
      StaffPin.create(await this.deps.hasher.hash(pin)),
    );
    return this.openSession();
  }

  async unlock(
    enteredPin: string,
  ): Promise<Opened | Exclude<UnlockResult, { ok: true }>> {
    const pin = await this.deps.pins.find();
    if (!pin) return { ok: false, error: "no-pin-yet" };
    if (pin.isPaused(this.deps.now())) {
      return { ok: false, error: "too-many-tries" };
    }

    if (!(await this.deps.hasher.matches(enteredPin, pin.pinHash))) {
      pin.recordWrongTry(this.deps.now());
      await this.deps.pins.save(pin);
      return {
        ok: false,
        error: pin.isPaused(this.deps.now()) ? "too-many-tries" : "wrong-pin",
      };
    }

    pin.recordCorrectTry();
    await this.deps.pins.save(pin);
    return this.openSession();
  }

  async lock(token: string | null): Promise<void> {
    if (token) await this.deps.sessions.close(token);
  }

  private async openSession(): Promise<Opened> {
    const now = this.deps.now();
    const token = this.deps.tokens.next();
    await this.deps.sessions.closeExpired(now);
    await this.deps.sessions.open(
      token,
      new Date(now.getTime() + SESSION_DURATION_MS),
    );
    return { ok: true, token };
  }
}
