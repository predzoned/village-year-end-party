"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { OpenCheckInButton } from "@/features/staff-access/ui";

const STAFF_PAGES = [
  { href: "/attendance", label: "Attendance" },
  { href: "/gift-exchange", label: "Gift exchange" },
  { href: "/raffle", label: "Raffle" },
  { href: "/raffle/prizes", label: "Prizes" },
  { href: "/draws", label: "Record of draws" },
  { href: "/settings", label: "Settings" },
];

function isCurrentPage(pathname: string, href: string): boolean {
  if (href === "/raffle") return pathname === href;
  return pathname.startsWith(href);
}

export function StaffNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Staff pages"
      className="dark flex flex-wrap items-center gap-1 border-b bg-background px-6 py-3 text-foreground"
    >
      {STAFF_PAGES.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={isCurrentPage(pathname, href) ? "page" : undefined}
          className="rounded-lg px-3 py-2 font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring aria-[current=page]:bg-secondary aria-[current=page]:text-foreground"
        >
          {label}
        </Link>
      ))}
      <div className="ml-auto">
        <OpenCheckInButton />
      </div>
    </nav>
  );
}
