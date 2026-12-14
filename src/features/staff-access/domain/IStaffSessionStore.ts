export interface IStaffSessionStore {
  open(token: string, expiresAt: Date): Promise<void>;
  isOpen(token: string, now: Date): Promise<boolean>;
  close(token: string): Promise<void>;
  closeExpired(now: Date): Promise<void>;
}
