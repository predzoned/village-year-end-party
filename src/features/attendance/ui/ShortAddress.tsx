import type { FamilyDto } from "../contracts/family-dto";
import { shortAddressLabel } from "./family-labels";

type ShortAddressProps = {
  family: Pick<FamilyDto, "block" | "lot" | "isShownByNameOnly">;
};

export function ShortAddress({ family }: ShortAddressProps) {
  if (family.isShownByNameOnly) return null;
  return (
    <span className="whitespace-nowrap"> ({shortAddressLabel(family)})</span>
  );
}
