import "server-only";
import { asc, eq } from "drizzle-orm";
import type { Database } from "@/kernel/server/db/database";
import { Address } from "../../domain/Address";
import { Family } from "../../domain/Family";
import type { IFamilyRepository } from "../../domain/IFamilyRepository";
import { familiesTable } from "./schema";

type FamilyRow = typeof familiesTable.$inferSelect;

function toFamily({ block, lot, ...row }: FamilyRow): Family {
  return Family.reconstitute({ ...row, address: Address.of(block, lot) });
}

function toRow(family: Family): FamilyRow {
  const { address, ...props } = family.toProps();
  return { ...props, block: address.block, lot: address.lot };
}

export class DrizzleFamilyRepository implements IFamilyRepository {
  constructor(private readonly database: () => Database) {}

  async findByNumber(number: number): Promise<Family | null> {
    const [row] = await this.database()
      .select()
      .from(familiesTable)
      .where(eq(familiesTable.number, number));
    return row ? toFamily(row) : null;
  }

  async findAllInNumberOrder(): Promise<Family[]> {
    const rows = await this.database()
      .select()
      .from(familiesTable)
      .orderBy(asc(familiesTable.number));
    return rows.map(toFamily);
  }

  async save(family: Family): Promise<void> {
    const row = toRow(family);
    await this.database()
      .insert(familiesTable)
      .values(row)
      .onConflictDoUpdate({ target: familiesTable.number, set: row });
  }

  async remove(number: number): Promise<void> {
    await this.database()
      .delete(familiesTable)
      .where(eq(familiesTable.number, number));
  }

  async removeAll(): Promise<void> {
    await this.database().delete(familiesTable);
  }
}
