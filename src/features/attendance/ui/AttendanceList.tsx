import Link from "next/link";
import { cn } from "@/kernel/ui/utils";
import type { AttendanceDto, FamilyDto } from "../contracts/family-dto";
import { addressLabel } from "./family-labels";

const GIFT_LABELS: Record<FamilyDto["gift"], string> = {
  brought: "Brought a gift",
  none: "No gift",
  "not-recorded": "Gift not recorded",
};

const PHOTO_LABELS: Record<FamilyDto["photo"], string> = {
  taken: "Photo taken",
  declined: "No photo by choice",
  missing: "Photo missing",
};

function StatusLabel({
  text,
  needsWork,
}: {
  text: string;
  needsWork: boolean;
}) {
  return (
    <span
      className={cn(
        needsWork &&
          "rounded-md bg-accent px-2 py-1 font-medium text-accent-foreground",
      )}
    >
      {text}
    </span>
  );
}

function FamilyRow({ family }: { family: FamilyDto }) {
  return (
    <tr className="relative border-b last:border-0 hover:bg-muted">
      <td className="w-28 py-3 pl-5 font-heading text-2xl text-berry">
        {family.number}
      </td>
      <td className="py-3 pr-4">
        <Link
          href={`/attendance/${family.number}`}
          className="font-semibold after:absolute after:inset-0"
        >
          {family.name}
        </Link>
        <p className="text-muted-foreground">{addressLabel(family)}</p>
      </td>
      <td className="py-3 pr-4">
        <StatusLabel
          text={GIFT_LABELS[family.gift]}
          needsWork={family.gift === "not-recorded"}
        />
      </td>
      <td className="py-3 pr-5">
        <StatusLabel
          text={PHOTO_LABELS[family.photo]}
          needsWork={family.photo === "missing"}
        />
      </td>
    </tr>
  );
}

export function AttendanceList({ attendance }: { attendance: AttendanceDto }) {
  if (attendance.families.length === 0) {
    return (
      <p className="text-lg text-muted-foreground">
        {attendance.checkedInCount === 0
          ? "No family has checked in yet. Open the check-in screen to start."
          : "No family matches that search."}
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <table className="w-full">
        <thead className="border-b bg-muted text-left text-muted-foreground">
          <tr>
            <th className="py-2 pl-5 font-medium">Number</th>
            <th className="py-2 font-medium">Family</th>
            <th className="py-2 font-medium">Gift</th>
            <th className="py-2 font-medium">Photo</th>
          </tr>
        </thead>
        <tbody>
          {attendance.families.map((family) => (
            <FamilyRow key={family.number} family={family} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
