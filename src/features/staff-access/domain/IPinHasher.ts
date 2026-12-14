export interface IPinHasher {
  hash(pin: string): Promise<string>;
  matches(pin: string, pinHash: string): Promise<boolean>;
}
