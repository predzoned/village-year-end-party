import type { ReactNode } from "react";
import { ShortAddress } from "@/features/attendance/ui";
import type { GiftExchangeDto } from "../contracts/gift-exchange-dto";

const TIME_FORMAT = new Intl.DateTimeFormat("en-PH", {
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});

function RecordRow({
  drawnAt,
  children,
}: {
  drawnAt: string;
  children: ReactNode;
}) {
  return (
    <li className="grid grid-cols-[7rem_1fr] gap-4 px-5 py-3">
      <time dateTime={drawnAt} className="text-muted-foreground">
        {TIME_FORMAT.format(new Date(drawnAt))}
      </time>
      <p>{children}</p>
    </li>
  );
}

export function GiftExchangeRecord({
  exchange,
}: {
  exchange: GiftExchangeDto;
}) {
  const { starter, handouts } = exchange;
  if (!starter) {
    return <p className="text-muted-foreground">No gift has been drawn yet.</p>;
  }
  return (
    <ol className="divide-y overflow-hidden rounded-2xl border bg-card">
      <RecordRow drawnAt={starter.drawnAt}>
        <strong>First to spin</strong>: #{starter.family.number}{" "}
        {starter.family.name}
        <ShortAddress family={starter.family} />
      </RecordRow>
      {handouts.map(({ receiver, giver, drawnAt }) => (
        <RecordRow key={receiver.number} drawnAt={drawnAt}>
          <strong>Gift {giver.number}</strong> from {giver.name}
          <ShortAddress family={giver} /> went to #{receiver.number}{" "}
          {receiver.name}
          <ShortAddress family={receiver} />
        </RecordRow>
      ))}
    </ol>
  );
}
