import Link from "next/link";
import { CheckInFlow, PrivacyNotice } from "@/features/attendance/ui";
import { isStaffAreaUnlocked } from "@/features/staff-access/server";
import { LockOnArrival } from "@/features/staff-access/ui";
import { SITE_NAME } from "./site";

export default async function CheckInPage() {
  return (
    <>
      {(await isStaffAreaUnlocked()) ? <LockOnArrival /> : null}
      <main className="grid flex-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <aside className="flex flex-col gap-8 bg-berry px-10 pb-10 text-white">
          <div aria-hidden="true" className="bunting -mx-10" />
          <p className="font-heading text-7xl leading-none">
            {SITE_NAME.split(" ").map((word) => (
              <span key={word} className="block whitespace-nowrap">
                {word}{" "}
              </span>
            ))}
          </p>
          <PrivacyNotice />
          <Link
            href="/unlock"
            className="mt-auto self-start font-medium underline underline-offset-4"
          >
            Staff area
          </Link>
        </aside>
        <div className="flex items-center px-12 py-10">
          <div className="w-full max-w-2xl">
            <CheckInFlow />
          </div>
        </div>
      </main>
    </>
  );
}
