import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getRaffle } from "@/features/raffle/server";
import { RaffleStage } from "@/features/raffle/ui";
import { isStaffAreaUnlocked } from "@/features/staff-access/server";

export const metadata: Metadata = { title: "Raffle" };

export default async function RafflePage() {
  if (!(await isStaffAreaUnlocked())) redirect("/unlock");
  const raffle = await getRaffle();

  return (
    <main className="dark flex flex-1 flex-col bg-background p-10 text-foreground">
      <RaffleStage raffle={raffle} />
    </main>
  );
}
