import type { Family } from "./Family";

export interface IFamilyRepository {
  findByNumber(number: number): Promise<Family | null>;
  findAllInNumberOrder(): Promise<Family[]>;
  save(family: Family): Promise<void>;
  remove(number: number): Promise<void>;
  removeAll(): Promise<void>;
}
