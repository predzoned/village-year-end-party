// The only place ui/ reaches the server. To move the API out, reimplement these with fetch.
export {
  lockStaffAreaAction as lockStaffArea,
  setUpStaffPinAction as setUpStaffPin,
  unlockStaffAreaAction as unlockStaffArea,
} from "../actions";
