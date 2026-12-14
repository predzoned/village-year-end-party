export interface IRandomPicker {
  // Returns an index from 0 up to, not including, `count`; each with exactly the same chance.
  pickIndex(count: number): number;
}
