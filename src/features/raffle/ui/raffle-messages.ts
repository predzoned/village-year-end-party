import type { RaffleRefusal } from "../contracts/raffle-dto";

export const RAFFLE_CONNECTION_PROBLEM =
  "That did not go through. Press the button again; if a winner was already drawn, you get that same result.";

const REFUSAL_MESSAGES: Record<RaffleRefusal, string> = {
  "prize-not-found": "This prize is no longer on the list.",
  "prize-has-winner": "This prize already has a winner, so it stays.",
  "none-left-of-prize": "Every one of this prize has been won.",
  "no-entries-left": "No entries are left in the raffle.",
  "not-the-latest-draw":
    "Only the latest prize can be spun again. The screen was updated.",
  "nobody-else-to-draw":
    "No other family is left to draw, so this result stays.",
};

export function raffleRefusalMessage(refusal: RaffleRefusal): string {
  return REFUSAL_MESSAGES[refusal];
}
