"use client";

import { Button } from "@/kernel/ui/button";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-5 p-6">
      <h1 className="text-4xl">The app cannot reach its database</h1>
      <p className="text-lg">
        Nothing that was saved is lost. Check that Docker Desktop is open, then
        try again. If that does not help, stop the app and run{" "}
        <code className="rounded bg-muted px-1.5 py-0.5">pnpm party:start</code>
        .
      </p>
      <Button size="xl" onClick={retry}>
        Try again
      </Button>
    </main>
  );
}
