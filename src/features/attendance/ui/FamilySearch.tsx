"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { Input } from "@/kernel/ui/input";
import { Label } from "@/kernel/ui/label";

export function FamilySearch({ searchText }: { searchText: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  function search(text: string) {
    const query = text ? `?${new URLSearchParams({ q: text })}` : "";
    startTransition(() => router.replace(`${pathname}${query}`));
  }

  return (
    <div className="w-full max-w-md">
      <Label htmlFor="family-search" className="sr-only">
        Search families
      </Label>
      <Input
        id="family-search"
        type="search"
        autoComplete="off"
        placeholder="Search by number, name, block or lot"
        defaultValue={searchText}
        onChange={(event) => search(event.target.value)}
        className="h-11 bg-card px-4 md:text-base"
      />
    </div>
  );
}
