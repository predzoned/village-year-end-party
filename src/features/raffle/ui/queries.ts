// The only place ui/ reaches the server. To move the API out, reimplement these with fetch.
export {
  addPrizeAction as addPrize,
  drawWinnerAction as drawWinner,
  redrawWinnerAction as redrawWinner,
  removePrizeAction as removePrize,
} from "../actions";
