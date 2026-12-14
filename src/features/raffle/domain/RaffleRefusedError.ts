import type { RaffleRefusal } from "../contracts/raffle-dto";

export class RaffleRefusedError extends Error {
  constructor(readonly refusal: RaffleRefusal) {
    super(`Raffle refused: ${refusal}`);
    this.name = "RaffleRefusedError";
  }
}
