"use client";

import { Button } from "@/kernel/ui/button";
import { lockStaffArea } from "./queries";

export function OpenCheckInButton() {
  async function lockAndOpenCheckIn() {
    await lockStaffArea();
    // A full page load, so the staff pages are not kept in memory behind the check-in screen.
    window.location.assign("/");
  }

  return (
    <Button size="lg" onClick={lockAndOpenCheckIn}>
      Lock and open check-in
    </Button>
  );
}
