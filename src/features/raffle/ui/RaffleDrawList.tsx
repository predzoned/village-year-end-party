import { ShortAddress } from "@/features/attendance/ui";
import type { RaffleDrawDto } from "../contracts/raffle-dto";

const TIME_FORMAT = new Intl.DateTimeFormat("en-PH", {
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});

export function RaffleDrawList({ draws }: { draws: RaffleDrawDto[] }) {
  if (draws.length === 0) {
    return (
      <p className="text-muted-foreground">
        No raffle winner has been drawn yet.
      </p>
    );
  }
  return (
    <ol className="divide-y overflow-hidden rounded-2xl border bg-card">
      {draws.map((draw) => (
        <li key={draw.id} className="grid grid-cols-[7rem_1fr] gap-4 px-5 py-3">
          <time dateTime={draw.drawnAt} className="text-muted-foreground">
            {TIME_FORMAT.format(new Date(draw.drawnAt))}
          </time>
          <p>
            <strong>{draw.prizeName}</strong>: #{draw.family.number}{" "}
            {draw.family.name}
            <ShortAddress family={draw.family} />
            {draw.isSetAside ? (
              <span className="text-muted-foreground"> (spun again)</span>
            ) : null}
          </p>
        </li>
      ))}
    </ol>
  );
}
