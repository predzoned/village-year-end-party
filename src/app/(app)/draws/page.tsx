import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getGiftExchange } from "@/features/gift-exchange/server";
import { GiftHandoutList } from "@/features/gift-exchange/ui";
import { getRaffle } from "@/features/raffle/server";
import { RaffleDrawList } from "@/features/raffle/ui";
import { isStaffAreaUnlocked } from "@/features/staff-access/server";

export const metadata: Metadata = { title: "Record of draws" };

export default async function DrawsPage() {
  if (!(await isStaffAreaUnlocked())) redirect("/unlock");
  const [{ handouts }, { draws }] = await Promise.all([
    getGiftExchange(),
    getRaffle(),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 p-8">
      <h1 className="text-4xl">Record of draws</h1>
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl">Gift exchange</h2>
        <GiftHandoutList handouts={handouts} />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl">Raffle</h2>
        <RaffleDrawList draws={draws} />
      </section>
    </main>
  );
}
