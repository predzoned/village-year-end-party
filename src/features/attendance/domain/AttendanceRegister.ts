import { AttendanceRefusedError } from "./errors";

type AttendanceRegisterProps = {
  lastNumber: number;
  giftsClosedAt: Date | null;
  removalsClosedAt: Date | null;
};

// Remembers the last number given out on its own, so a removed family's number is never handed to the next one (BR-ATT-2).
export class AttendanceRegister {
  private constructor(private props: AttendanceRegisterProps) {}

  static empty(): AttendanceRegister {
    return new AttendanceRegister({
      lastNumber: 0,
      giftsClosedAt: null,
      removalsClosedAt: null,
    });
  }

  static reconstitute(props: AttendanceRegisterProps): AttendanceRegister {
    return new AttendanceRegister(props);
  }

  get lastNumber(): number {
    return this.props.lastNumber;
  }

  get giftsClosedAt(): Date | null {
    return this.props.giftsClosedAt;
  }

  get removalsClosedAt(): Date | null {
    return this.props.removalsClosedAt;
  }

  issueNextNumber(): number {
    const nextNumber = this.props.lastNumber + 1;
    this.props = { ...this.props, lastNumber: nextNumber };
    return nextNumber;
  }

  closeGifts(now: Date): void {
    this.props = {
      ...this.props,
      giftsClosedAt: this.props.giftsClosedAt ?? now,
    };
  }

  closeRemovals(now: Date): void {
    this.props = {
      ...this.props,
      removalsClosedAt: this.props.removalsClosedAt ?? now,
    };
  }

  assertGiftsAreOpen(): void {
    if (this.props.giftsClosedAt) {
      throw new AttendanceRefusedError("gifts-closed");
    }
  }

  assertRemovalsAreOpen(): void {
    if (this.props.removalsClosedAt) {
      throw new AttendanceRefusedError("removals-closed");
    }
  }
}
