import type {
  FamilyDetails,
  Gift,
  PhotoDecision,
} from "../contracts/family-dto";
import { Address } from "./Address";
import { AttendanceRefusedError } from "./errors";
import type { FamilyEditor } from "./FamilyEditor";

type FamilyProps = {
  number: number;
  name: string;
  address: Address;
  checkedInAt: Date;
  gift: Gift;
  photoDecision: PhotoDecision | null;
  photoDecidedAt: Date | null;
  photoTakenAt: Date | null;
  checkInPass: string | null;
};

type CheckInProps = FamilyDetails & {
  number: number;
  checkInPass: string;
  checkedInAt: Date;
};

function tidyName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export class Family {
  private constructor(private props: FamilyProps) {}

  static checkIn(checkIn: CheckInProps): Family {
    return new Family({
      number: checkIn.number,
      name: tidyName(checkIn.name),
      address: Address.of(checkIn.block, checkIn.lot),
      checkedInAt: checkIn.checkedInAt,
      gift: "not-recorded",
      photoDecision: null,
      photoDecidedAt: null,
      photoTakenAt: null,
      checkInPass: checkIn.checkInPass,
    });
  }

  static reconstitute(props: FamilyProps): Family {
    return new Family(props);
  }

  get number(): number {
    return this.props.number;
  }

  get name(): string {
    return this.props.name;
  }

  get address(): Address {
    return this.props.address;
  }

  get gift(): Gift {
    return this.props.gift;
  }

  get photoTakenAt(): Date | null {
    return this.props.photoTakenAt;
  }

  get photoStatus(): "missing" | "taken" | "declined" {
    if (this.props.photoDecision === "declined") return "declined";
    return this.props.photoTakenAt ? "taken" : "missing";
  }

  toProps(): Readonly<FamilyProps> {
    return this.props;
  }

  assertEditableBy(editor: FamilyEditor): void {
    if (editor.kind === "staff") return;
    const holdsPass =
      this.props.checkInPass !== null && this.props.checkInPass === editor.pass;
    if (!holdsPass) throw new AttendanceRefusedError("not-allowed");
  }

  finishCheckIn(): void {
    this.props = { ...this.props, checkInPass: null };
  }

  correctDetails(details: FamilyDetails): void {
    this.props = {
      ...this.props,
      name: tidyName(details.name),
      address: Address.of(details.block, details.lot),
    };
  }

  decideOnPhoto(decision: PhotoDecision, now: Date): void {
    this.props = {
      ...this.props,
      photoDecision: decision,
      photoDecidedAt: now,
      photoTakenAt: decision === "declined" ? null : this.props.photoTakenAt,
    };
  }

  recordPhotoTaken(now: Date): void {
    if (this.props.photoDecision !== "agreed") {
      throw new AttendanceRefusedError("photo-not-agreed");
    }
    this.props = { ...this.props, photoTakenAt: now };
  }

  recordGift(gift: Exclude<Gift, "not-recorded">): void {
    this.props = { ...this.props, gift };
  }

  matches(searchText: string): boolean {
    const wanted = searchText.trim().toLowerCase();
    const { block, lot } = this.props.address;
    const searchable =
      `#${this.number} ${this.name} block ${block} lot ${lot}`.toLowerCase();
    return searchable.includes(wanted);
  }
}
