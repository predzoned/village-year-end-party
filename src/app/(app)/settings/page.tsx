import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ClearPartyForm, ClearPartyWarning } from "@/features/party-reset/ui";
import { isStaffAreaUnlocked } from "@/features/staff-access/server";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  if (!(await isStaffAreaUnlocked())) redirect("/unlock");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-8">
      <h1 className="text-4xl">Settings</h1>
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl">Clear all party data</h2>
        <ClearPartyWarning />
        <ClearPartyForm />
      </section>
    </main>
  );
}
