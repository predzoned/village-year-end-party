import { cn } from "@/kernel/ui/utils";
import type * as React from "react";

// A large answer button. Nothing looks chosen until someone presses one.
function Choice({
  className,
  isChosen = false,
  ...props
}: React.ComponentProps<"button"> & { isChosen?: boolean }) {
  return (
    <button
      type="button"
      data-slot="choice"
      aria-pressed={isChosen}
      className={cn(
        "flex w-full flex-col gap-1 rounded-xl border-2 border-input bg-card px-5 py-4 text-left text-card-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-pressed:border-primary aria-pressed:bg-secondary",
        className,
      )}
      {...props}
    />
  );
}

function ChoiceTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="choice-title"
      className={cn("font-semibold text-lg", className)}
      {...props}
    />
  );
}

function ChoiceDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="choice-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  );
}

export { Choice, ChoiceDescription, ChoiceTitle };
