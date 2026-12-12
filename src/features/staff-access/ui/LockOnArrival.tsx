"use client";

import { useEffect } from "react";
import { lockStaffArea } from "./queries";

// Families use the check-in screen, so reaching it any other way (the Back button, say) also locks the staff area.
export function LockOnArrival() {
  useEffect(() => {
    void lockStaffArea();
  }, []);

  return null;
}
