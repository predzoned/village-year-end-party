export interface IFamilyPhotoStore {
  find(familyNumber: number): Promise<Uint8Array | null>;
  save(familyNumber: number, jpeg: Uint8Array): Promise<void>;
  remove(familyNumber: number): Promise<void>;
}
