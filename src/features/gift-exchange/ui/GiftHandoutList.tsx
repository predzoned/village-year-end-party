import type { GiftHandoutDto } from "../contracts/gift-exchange-dto";

const TIME_FORMAT = new Intl.DateTimeFormat("en-PH", {
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});

export function GiftHandoutList({ handouts }: { handouts: GiftHandoutDto[] }) {
  if (handouts.length === 0) {
    return <p className="text-muted-foreground">No gift has been drawn yet.</p>;
  }
  return (
    <ol className="divide-y overflow-hidden rounded-2xl border bg-card">
      {handouts.map(({ receiver, giver, drawnAt }) => (
        <li
          key={receiver.number}
          className="grid grid-cols-[7rem_1fr] gap-4 px-5 py-3"
        >
          <time dateTime={drawnAt} className="text-muted-foreground">
            {TIME_FORMAT.format(new Date(drawnAt))}
          </time>
          <p>
            <strong>Gift {giver.number}</strong> from {giver.name} went to #
            {receiver.number} {receiver.name}
          </p>
        </li>
      ))}
    </ol>
  );
}
