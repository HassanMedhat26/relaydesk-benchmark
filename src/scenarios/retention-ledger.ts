export type HoldEvent = {
  recordId: string;
  holdId: string;
  effectiveAtMs: number;
  state: 'placed' | 'released';
};

export function latestHoldEvents(
  events: readonly HoldEvent[], asOfMs: number, keyFor: (event: HoldEvent) => string,
): HoldEvent[] {
  const latest = new Map<string, HoldEvent>();
  for (const event of events) {
    if (event.effectiveAtMs > asOfMs) continue;
    const key = keyFor(event);
    const previous = latest.get(key);
    if (!previous || previous.effectiveAtMs <= event.effectiveAtMs) {
      latest.set(key, event);
    }
  }
  return [...latest.values()];
}
