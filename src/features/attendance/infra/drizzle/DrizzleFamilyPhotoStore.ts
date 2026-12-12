import "server-only";
import { eq } from "drizzle-orm";
import type { Database } from "@/kernel/server/db/database";
import type { IFamilyPhotoStore } from "../../domain/IFamilyPhotoStore";
import { familyPhotosTable } from "./schema";

export class DrizzleFamilyPhotoStore implements IFamilyPhotoStore {
  constructor(private readonly database: () => Database) {}

  async find(familyNumber: number): Promise<Uint8Array | null> {
    const [row] = await this.database()
      .select()
      .from(familyPhotosTable)
      .where(eq(familyPhotosTable.familyNumber, familyNumber));
    return row?.jpeg ?? null;
  }

  async save(familyNumber: number, jpeg: Uint8Array): Promise<void> {
    await this.database()
      .insert(familyPhotosTable)
      .values({ familyNumber, jpeg })
      .onConflictDoUpdate({
        target: familyPhotosTable.familyNumber,
        set: { jpeg },
      });
  }

  async remove(familyNumber: number): Promise<void> {
    await this.database()
      .delete(familyPhotosTable)
      .where(eq(familyPhotosTable.familyNumber, familyNumber));
  }
}
