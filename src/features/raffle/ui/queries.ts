// The only place ui/ reaches the server. To move the API out, reimplement these with fetch.
export {
  addPrizeAction as addPrize,
  drawWinnerAction as drawWinner,
  removePrizeAction as removePrize,
  setDrawAsideAction as setDrawAside,
} from "../actions";
