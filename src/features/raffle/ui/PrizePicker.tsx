import { Choice, ChoiceDescription, ChoiceTitle } from "@/kernel/ui/choice";
import type { PrizeDto } from "../contracts/raffle-dto";

type PrizePickerProps = {
  prizes: PrizeDto[];
  chosenPrizeId: string | null;
  isDisabled: boolean;
  onChoose: (prizeId: string) => void;
};

export function PrizePicker({
  prizes,
  chosenPrizeId,
  isDisabled,
  onChoose,
}: PrizePickerProps) {
  return (
    <div className="grid max-h-[46vh] gap-3 overflow-y-auto p-1 sm:grid-cols-2">
      {prizes.map((prize) => (
        <Choice
          key={prize.id}
          isChosen={prize.id === chosenPrizeId}
          disabled={isDisabled || prize.leftToDraw === 0}
          onClick={() => onChoose(prize.id)}
        >
          <ChoiceTitle>{prize.name}</ChoiceTitle>
          <ChoiceDescription>
            {prize.leftToDraw === 0
              ? "All won"
              : `${prize.leftToDraw} of ${prize.quantity} left`}
          </ChoiceDescription>
        </Choice>
      ))}
    </div>
  );
}
