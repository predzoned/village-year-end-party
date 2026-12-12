import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getRaffle } from "@/features/raffle/server";
import { AddPrizeForm, PrizeList } from "@/features/raffle/ui";
import { isStaffAreaUnlocked } from "@/features/staff-access/server";

export const metadata: Metadata = { title: "Prizes" };

export default async function PrizesPage() {
  if (!(await isStaffAreaUnlocked())) redirect("/unlock");
  const { prizes } = await getRaffle();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 p-8">
      <h1 className="text-4xl">Raffle prizes</h1>
      <AddPrizeForm />
      <PrizeList prizes={prizes} />
    </main>
  );
}
