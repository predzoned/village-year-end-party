import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffAccessStatus } from "@/features/staff-access/server";
import { StaffPinForm } from "@/features/staff-access/ui";

export const metadata: Metadata = { title: "Staff area" };

export default async function UnlockPage() {
  const status = await getStaffAccessStatus();
  if (status === "unlocked") redirect("/attendance");
  const isFirstTime = status === "no-pin-yet";

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 p-6">
      <h1 className="text-4xl">
        {isFirstTime ? "Set the staff PIN" : "Staff area"}
      </h1>
      <p className="text-lg text-muted-foreground">
        {isFirstTime
          ? "Choose a PIN for the organizers. It opens the attendance list, the prizes and the draws."
          : "Enter the PIN to open the attendance list, the prizes and the draws."}
      </p>
      <StaffPinForm isFirstTime={isFirstTime} />
      <Link
        href="/"
        className="self-start font-medium underline underline-offset-4"
      >
        Back to check-in
      </Link>
    </main>
  );
}
