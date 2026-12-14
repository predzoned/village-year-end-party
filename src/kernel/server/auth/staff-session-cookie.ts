import "server-only";
import { cookies } from "next/headers";

const COOKIE_NAME = "staff_session";

export async function readStaffSessionToken(): Promise<string | null> {
  return (await cookies()).get(COOKIE_NAME)?.value ?? null;
}

// No expiry date, so the browser forgets it when the app closes. Not `secure`: the app is served from http://localhost.
export async function writeStaffSessionToken(token: string): Promise<void> {
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    path: "/",
  });
}

export async function forgetStaffSessionToken(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}
