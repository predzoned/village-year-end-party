import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { familyNumberSchema } from "@/features/attendance/contracts/family-dto";
import { getAttendance, getFamily } from "@/features/attendance/server";
import { FamilyEditorPanel } from "@/features/attendance/ui";
import { isStaffAreaUnlocked } from "@/features/staff-access/server";

export const metadata: Metadata = { title: "Family" };

export default async function FamilyPage({
  params,
}: PageProps<"/attendance/[number]">) {
  if (!(await isStaffAreaUnlocked())) redirect("/unlock");
  const number = familyNumberSchema.safeParse(Number((await params).number));
  const family = number.success ? await getFamily(number.data) : null;
  if (!family) notFound();
  const { areGiftsClosed, areRemovalsClosed } = await getAttendance();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-8">
      <Link
        href="/attendance"
        className="self-start font-medium underline underline-offset-4"
      >
        Back to attendance
      </Link>
      <h1 className="sr-only">
        Family #{family.number} {family.name}
      </h1>
      <FamilyEditorPanel
        family={family}
        areGiftsClosed={areGiftsClosed}
        areRemovalsClosed={areRemovalsClosed}
      />
    </main>
  );
}
