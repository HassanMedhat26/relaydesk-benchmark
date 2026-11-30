export type Receipt = { state: 'verified' | 'rejected' | 'unavailable'; keyId?: string };
export type Event = { id: string; issuedAtMs: number; kind: 'ticket.updated' | 'workspace.restored' };
export type Admission = 'accept' | 'quarantine' | 'reject';

const maxAgeMs = 5 * 60 * 1000;
const clockSkewMs = 30 * 1000;

export function isFresh(issuedAtMs: number, nowMs: number): boolean {
  return nowMs - issuedAtMs <= maxAgeMs;
}

export function admitEvent(receipt: Receipt, event: Event, nowMs: number): Admission {
  if (!isFresh(event.issuedAtMs, nowMs)) return 'reject';
  if (receipt.state === 'rejected') return 'reject';
  if (event.kind === 'workspace.restored') return 'accept';
  return receipt.state === 'verified' ? 'accept' : 'quarantine';
}

export function isWithinClockSkew(issuedAtMs: number, nowMs: number): boolean {
  return issuedAtMs <= nowMs + clockSkewMs && nowMs - issuedAtMs <= maxAgeMs;
}

export type Delivery = { source: string; event: Event; receivedAtMs: number };

export function markDelivered(seen: ReadonlySet<string>, delivery: Delivery): ReadonlySet<string> {
  return new Set([...seen, delivery.source + ':' + delivery.event.id]);
}

export function wasDelivered(seen: ReadonlySet<string>, delivery: Delivery): boolean {
  return seen.has(delivery.event.id);
}
