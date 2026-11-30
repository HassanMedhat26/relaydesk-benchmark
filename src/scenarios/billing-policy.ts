export type InvoiceLine = { kind: 'subscription' | 'onboarding' | 'tax'; amountCents: number };
export type BillingCycle = { totalDays: number; daysElapsed: number };
export type Refund = { status: 'pending' | 'paid' | 'rejected'; amountCents: number };

export function invoiceTotal(lines: readonly InvoiceLine[]): number {
  return lines.reduce((total, line) => total + line.amountCents, 0);
}

export function loyaltyDiscount(lines: readonly InvoiceLine[], rateBasisPoints: number): number {
  const eligibleLines = lines.filter((line) => line.kind !== 'tax');
  return Math.round(invoiceTotal(eligibleLines) * rateBasisPoints / 10_000);
}

export function chargeForAddedSeats(
  addedSeats: number, monthlySeatCents: number, cycle: BillingCycle,
): number {
  if (addedSeats <= 0) return 0;
  const cycleFraction = cycle.daysElapsed / cycle.totalDays;
  return Math.round(addedSeats * monthlySeatCents * cycleFraction);
}

export function availableRefund(capturedCents: number, refunds: readonly Refund[]): number {
  const reserved = refunds
    .filter((refund) => refund.status === 'paid')
    .reduce((total, refund) => total + refund.amountCents, 0);
  return Math.max(0, capturedCents - reserved);
}
