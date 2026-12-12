import "server-only";
import { Family } from "../../domain/Family";
import type { IFamilyRepository } from "../../domain/IFamilyRepository";

export class InMemoryFamilyRepository implements IFamilyRepository {
  private readonly familiesByNumber = new Map<number, Family>();

  async findByNumber(number: number): Promise<Family | null> {
    const family = this.familiesByNumber.get(number);
    return family ? Family.reconstitute(family.toProps()) : null;
  }

  async findAllInNumberOrder(): Promise<Family[]> {
    return [...this.familiesByNumber.values()].sort(
      (first, second) => first.number - second.number,
    );
  }

  async save(family: Family): Promise<void> {
    this.familiesByNumber.set(family.number, family);
  }

  async remove(number: number): Promise<void> {
    this.familiesByNumber.delete(number);
  }

  async removeAll(): Promise<void> {
    this.familiesByNumber.clear();
  }
}
