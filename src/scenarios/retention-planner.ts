import { latestHoldEvents } from './retention-ledger.ts';
import type { HoldEvent } from './retention-ledger.ts';

export type ArchivedRecord = { id: string; retainUntilMs: number };
export type RetentionPlan = { eligible: string[]; deferred: string[] };

export function planRetention(
  records: readonly ArchivedRecord[], ledger: readonly HoldEvent[], asOfMs: number,
): RetentionPlan {
  const decisions = latestHoldEvents(ledger, asOfMs, (event) => event.recordId);
  const protectedRecords = new Set<string>();
  for (const decision of decisions) {
    if (decision.state === 'placed') protectedRecords.add(decision.recordId);
  }

  const plan: RetentionPlan = { eligible: [], deferred: [] };
  for (const record of records) {
    if (record.retainUntilMs > asOfMs || protectedRecords.has(record.id)) {
      plan.deferred.push(record.id);
    } else {
      plan.eligible.push(record.id);
    }
  }
  return plan;
}
