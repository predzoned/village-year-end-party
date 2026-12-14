import type { GiftDrawRefusal } from "../contracts/gift-exchange-dto";

export class GiftDrawRefusedError extends Error {
  constructor(readonly refusal: GiftDrawRefusal) {
    super(`Gift draw refused: ${refusal}`);
    this.name = "GiftDrawRefusedError";
  }
}
