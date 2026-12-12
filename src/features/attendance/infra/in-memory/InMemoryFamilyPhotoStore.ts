import "server-only";
import type { IFamilyPhotoStore } from "../../domain/IFamilyPhotoStore";

export class InMemoryFamilyPhotoStore implements IFamilyPhotoStore {
  private readonly jpegsByFamily = new Map<number, Uint8Array>();

  async find(familyNumber: number): Promise<Uint8Array | null> {
    return this.jpegsByFamily.get(familyNumber) ?? null;
  }

  async save(familyNumber: number, jpeg: Uint8Array): Promise<void> {
    this.jpegsByFamily.set(familyNumber, jpeg);
  }

  async remove(familyNumber: number): Promise<void> {
    this.jpegsByFamily.delete(familyNumber);
  }
}
