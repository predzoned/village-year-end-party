import { FamilyCard } from "@/features/attendance/ui";
import type {
  ExchangeFamily,
  GiftHandoutDto,
} from "../contracts/gift-exchange-dto";

export function DrawnStarter({ family }: { family: ExchangeFamily }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-5xl text-gold">Number {family.number} goes first!</h2>
      <FamilyCard family={family} size="large" />
    </section>
  );
}

export function DrawnGift({ handout }: { handout: GiftHandoutDto }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-5xl text-gold">
        Gift number {handout.giver.number}!
      </h2>
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground text-xl">This gift is from</p>
        <FamilyCard family={handout.giver} size="large" />
      </div>
      <p className="text-balance text-2xl">
        It goes to #{handout.receiver.number} {handout.receiver.name}.
      </p>
    </section>
  );
}
