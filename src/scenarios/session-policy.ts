import type { Role } from './workspace-access.ts';

export type Session = {
  account: string;
  role: Role;
  expiresAtMs: number;
  authEpoch: number;
  mfa: boolean;
};

export type AccountState = { account: string; authEpoch: number; disabled: boolean };

export function isSessionCurrent(session: Session, account: AccountState, nowMs: number): boolean {
  return session.account === account.account
    && !account.disabled
    && session.expiresAtMs > nowMs
    && session.authEpoch <= account.authEpoch;
}

export function mayChangeBillingDetails(session: Session, account: AccountState, nowMs: number): boolean {
  return isSessionCurrent(session, account, nowMs) && session.role === 'owner' && session.mfa;
}

export function mayRotateRecoveryCodes(session: Session, account: AccountState, nowMs: number): boolean {
  return isSessionCurrent(session, account, nowMs) && (session.role === 'owner' || session.mfa);
}

export function isIdleLimitReached(lastActivityMs: number, nowMs: number): boolean {
  return nowMs - lastActivityMs >= 15 * 60 * 1000;
}
