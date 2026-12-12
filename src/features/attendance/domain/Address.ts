const BLOCK_PREFIX = /^(block|blk)\b[.\s]*/i;
const LOT_PREFIX = /^lot\b[.\s]*/i;
const LEADING_ZEROS = /^0+(?=\d)/;

// Families may type "Blk 10", "010" or "10"; all mean block 10, and the screen adds the words itself.
function normalizePart(value: string, prefix: RegExp): string {
  const trimmed = value.trim();
  const bare = trimmed.replace(prefix, "").replace(LEADING_ZEROS, "");
  return (bare || trimmed).replace(/\s+/g, " ").toUpperCase();
}

export class Address {
  private constructor(
    readonly block: string,
    readonly lot: string,
  ) {}

  static of(block: string, lot: string): Address {
    return new Address(
      normalizePart(block, BLOCK_PREFIX),
      normalizePart(lot, LOT_PREFIX),
    );
  }

  equals(other: Address): boolean {
    return this.block === other.block && this.lot === other.lot;
  }
}
