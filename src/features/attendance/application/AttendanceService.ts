import type {
  CheckInInput,
  CorrectDetailsInput,
  PhotoDecision,
  RecordGiftInput,
} from "../contracts/family-dto";
import { Address } from "../domain/Address";
import { AttendanceRegister } from "../domain/AttendanceRegister";
import {
  AddressAlreadyCheckedInError,
  AttendanceRefusedError,
} from "../domain/errors";
import { Family } from "../domain/Family";
import type { FamilyEditor } from "../domain/FamilyEditor";
import type { IAttendanceRegisterRepository } from "../domain/IAttendanceRegisterRepository";
import type { ICheckInPassGenerator } from "../domain/ICheckInPassGenerator";
import type { IFamilyPhotoStore } from "../domain/IFamilyPhotoStore";
import type { IFamilyRepository } from "../domain/IFamilyRepository";

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];

function isJpeg(bytes: Uint8Array): boolean {
  return JPEG_SIGNATURE.every((byte, index) => bytes[index] === byte);
}

type AttendanceServiceDependencies = {
  families: IFamilyRepository;
  photos: IFamilyPhotoStore;
  registers: IAttendanceRegisterRepository;
  passes: ICheckInPassGenerator;
  now: () => Date;
};

export class AttendanceService {
  constructor(private readonly deps: AttendanceServiceDependencies) {}

  listFamilies(): Promise<Family[]> {
    return this.deps.families.findAllInNumberOrder();
  }

  findFamily(number: number): Promise<Family | null> {
    return this.deps.families.findByNumber(number);
  }

  findPhoto(number: number): Promise<Uint8Array | null> {
    return this.deps.photos.find(number);
  }

  loadRegister(): Promise<AttendanceRegister> {
    return this.deps.registers.load();
  }

  async checkIn(
    input: CheckInInput,
  ): Promise<{ family: Family; pass: string }> {
    if (!input.isSharedAddressConfirmed) await this.assertAddressIsNew(input);

    const register = await this.deps.registers.load();
    const pass = this.deps.passes.next();
    const family = Family.checkIn({
      name: input.name,
      block: input.block,
      lot: input.lot,
      number: register.issueNextNumber(),
      checkInPass: pass,
      checkedInAt: this.deps.now(),
    });
    await this.deps.registers.save(register);
    await this.deps.families.save(family);
    return { family, pass };
  }

  async finishCheckIn(number: number, pass: string): Promise<Family> {
    const family = await this.getEditableFamily(number, {
      kind: "check-in",
      pass,
    });
    family.finishCheckIn();
    await this.deps.families.save(family);
    return family;
  }

  async correctDetails(input: CorrectDetailsInput): Promise<Family> {
    const family = await this.getEditableFamily(input.number, {
      kind: "staff",
    });
    family.correctDetails(input);
    await this.deps.families.save(family);
    return family;
  }

  async recordPhotoDecision(
    number: number,
    decision: PhotoDecision,
    editor: FamilyEditor,
  ): Promise<Family> {
    const family = await this.getEditableFamily(number, editor);
    family.decideOnPhoto(decision, this.deps.now());
    if (decision === "declined") await this.deps.photos.remove(number);
    await this.deps.families.save(family);
    return family;
  }

  async savePhoto(
    number: number,
    jpeg: Uint8Array,
    editor: FamilyEditor,
  ): Promise<Family> {
    if (!isJpeg(jpeg)) throw new AttendanceRefusedError("not-a-jpeg");
    const family = await this.getEditableFamily(number, editor);
    family.recordPhotoTaken(this.deps.now());
    await this.deps.photos.save(number, jpeg);
    await this.deps.families.save(family);
    return family;
  }

  async recordGift(
    number: number,
    gift: RecordGiftInput["gift"],
    editor: FamilyEditor,
  ): Promise<Family> {
    const family = await this.getEditableFamily(number, editor);
    (await this.deps.registers.load()).assertGiftsAreOpen();
    family.recordGift(gift);
    await this.deps.families.save(family);
    return family;
  }

  async removeFamily(number: number): Promise<void> {
    (await this.deps.registers.load()).assertRemovalsAreOpen();
    await this.getEditableFamily(number, { kind: "staff" });
    await this.deps.photos.remove(number);
    await this.deps.families.remove(number);
  }

  async closeGifts(): Promise<void> {
    const register = await this.deps.registers.load();
    register.closeGifts(this.deps.now());
    await this.deps.registers.save(register);
  }

  async closeRemovals(): Promise<void> {
    const register = await this.deps.registers.load();
    register.closeRemovals(this.deps.now());
    await this.deps.registers.save(register);
  }

  async clear(): Promise<void> {
    await this.deps.families.removeAll();
    await this.deps.registers.save(AttendanceRegister.empty());
  }

  private async assertAddressIsNew(input: CheckInInput): Promise<void> {
    const address = Address.of(input.block, input.lot);
    const families = await this.deps.families.findAllInNumberOrder();
    const neighbours = families.filter((family) =>
      family.address.equals(address),
    );
    if (neighbours.length > 0) {
      throw new AddressAlreadyCheckedInError(neighbours);
    }
  }

  private async getEditableFamily(
    number: number,
    editor: FamilyEditor,
  ): Promise<Family> {
    const family = await this.deps.families.findByNumber(number);
    if (!family) throw new AttendanceRefusedError("family-not-found");
    family.assertEditableBy(editor);
    return family;
  }
}
