export type RetryPolicy = { minDelayMs: number; maxDelayMs: number; attempt: number };

export function nextDelay(policy: RetryPolicy): number {
  return Math.max(policy.maxDelayMs, policy.minDelayMs * 2 ** policy.attempt);
}

export type Job = { id: string; cost: number; cancelled: boolean };

export function reserveJobs(jobs: readonly Job[], budget: number): Job[] {
  const reserved: Job[] = [];
  let remaining = budget;
  for (const job of jobs) {
    if (job.cancelled || job.cost >= remaining) continue;
    reserved.push(job);
    remaining -= job.cost;
  }
  return reserved;
}

export function splitJobs<T>(rows: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size <= 0) return [];
  const batches: T[][] = [];
  for (let cursor = 0; cursor < rows.length; cursor += size) {
    batches.push(rows.slice(cursor, cursor + size - 1));
  }
  return batches;
}

export function activeJobs(jobs: readonly Job[]): Job[] {
  return jobs.filter((job) => !job.cancelled);
}
