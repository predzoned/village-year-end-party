import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getGiftExchange } from "@/features/gift-exchange/server";
import { GiftExchangeStage } from "@/features/gift-exchange/ui";
import { isStaffAreaUnlocked } from "@/features/staff-access/server";

export const metadata: Metadata = { title: "Gift exchange" };

export default async function GiftExchangePage() {
  if (!(await isStaffAreaUnlocked())) redirect("/unlock");
  const exchange = await getGiftExchange();

  return (
    <main className="dark flex flex-1 flex-col bg-background p-10 text-foreground">
      <GiftExchangeStage exchange={exchange} />
    </main>
  );
}
