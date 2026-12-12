import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAttendance } from "@/features/attendance/server";
import {
  AttendanceList,
  AttendanceSummary,
  FamilySearch,
} from "@/features/attendance/ui";
import { isStaffAreaUnlocked } from "@/features/staff-access/server";

export const metadata: Metadata = { title: "Attendance" };

export default async function AttendancePage({
  searchParams,
}: PageProps<"/attendance">) {
  if (!(await isStaffAreaUnlocked())) redirect("/unlock");
  const { q } = await searchParams;
  const searchText = typeof q === "string" ? q : "";
  const attendance = await getAttendance(searchText);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-4xl">Attendance</h1>
        <AttendanceSummary attendance={attendance} />
      </div>
      <FamilySearch searchText={searchText} />
      <AttendanceList attendance={attendance} />
    </main>
  );
}
