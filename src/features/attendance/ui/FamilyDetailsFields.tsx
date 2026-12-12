import { Input } from "@/kernel/ui/input";
import { Label } from "@/kernel/ui/label";
import type { FamilyDetails } from "../contracts/family-dto";

const LARGE_INPUT = "h-14 bg-card px-4 text-xl md:text-xl";

type FamilyDetailsFieldsProps = {
  defaultDetails?: FamilyDetails;
  shouldFocusFirst?: boolean;
};

export function FamilyDetailsFields({
  defaultDetails,
  shouldFocusFirst = false,
}: FamilyDetailsFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-5">
      <div className="col-span-2 flex flex-col gap-2">
        <Label htmlFor="name" className="text-lg">
          Family name
        </Label>
        <Input
          id="name"
          name="name"
          autoComplete="off"
          autoFocus={shouldFocusFirst}
          placeholder="Dela Cruz - Bonifacio Family"
          defaultValue={defaultDetails?.name}
          className={LARGE_INPUT}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="block" className="text-lg">
          Block
        </Label>
        <Input
          id="block"
          name="block"
          autoComplete="off"
          placeholder="10"
          defaultValue={defaultDetails?.block}
          className={LARGE_INPUT}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="lot" className="text-lg">
          Lot
        </Label>
        <Input
          id="lot"
          name="lot"
          autoComplete="off"
          placeholder="12"
          defaultValue={defaultDetails?.lot}
          className={LARGE_INPUT}
        />
      </div>
    </div>
  );
}
