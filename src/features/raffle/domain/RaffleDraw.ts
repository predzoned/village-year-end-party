export type RaffleDraw = {
  id: string;
  prizeId: string | null;
  prizeName: string;
  familyNumber: number;
  drawnAt: Date;
  setAsideAt: Date | null;
};
