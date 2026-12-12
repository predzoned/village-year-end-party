import type { GiftHandout } from "./GiftHandout";

export interface IGiftHandoutRepository {
  findAllInDrawOrder(): Promise<GiftHandout[]>;
  add(handout: GiftHandout): Promise<void>;
  removeAll(): Promise<void>;
}
