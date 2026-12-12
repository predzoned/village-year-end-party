const MAX_WRONG_TRIES = 5;
const LOCKOUT_MS = 60_000;

type StaffPinProps = {
  pinHash: string;
  failedAttempts: number;
  lockedUntil: Date | null;
};

// A short PIN is easy to guess by trying them all, so wrong tries pause the keypad for a minute.
export class StaffPin {
  private constructor(private props: StaffPinProps) {}

  static create(pinHash: string): StaffPin {
    return new StaffPin({ pinHash, failedAttempts: 0, lockedUntil: null });
  }

  static reconstitute(props: StaffPinProps): StaffPin {
    return new StaffPin(props);
  }

  get pinHash(): string {
    return this.props.pinHash;
  }

  get failedAttempts(): number {
    return this.props.failedAttempts;
  }

  get lockedUntil(): Date | null {
    return this.props.lockedUntil;
  }

  isPaused(now: Date): boolean {
    return this.props.lockedUntil !== null && now < this.props.lockedUntil;
  }

  recordCorrectTry(): void {
    this.props = { ...this.props, failedAttempts: 0, lockedUntil: null };
  }

  recordWrongTry(now: Date): void {
    const failedAttempts = this.props.failedAttempts + 1;
    const shouldPause = failedAttempts >= MAX_WRONG_TRIES;
    this.props = {
      ...this.props,
      failedAttempts: shouldPause ? 0 : failedAttempts,
      lockedUntil: shouldPause ? new Date(now.getTime() + LOCKOUT_MS) : null,
    };
  }
}
