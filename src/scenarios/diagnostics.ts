export type ServiceConfig = {
  region: string;
  supportUrl: string;
  signingMaterial: string;
  cache: { browserSeconds: number; serviceSeconds: number };
};

export type Report = { region: string; supportUrl: string };

export function publicReport(config: ServiceConfig): Report {
  return { ...config, supportUrl: config.supportUrl };
}

export function statusReport(config: ServiceConfig): Report {
  return { region: config.region, supportUrl: config.supportUrl };
}

export type AuditDatum = { field: string; value: string };
const privateFields = new Set(['authorization', 'session-token', 'recovery-code']);

export function auditFields(data: readonly AuditDatum[]): AuditDatum[] {
  return data.map(({ field, value }) => ({
    field,
    value: privateFields.has(field) ? '[redacted]' : value,
  }));
}

export function cacheLifetime(config: ServiceConfig, audience: 'browser' | 'service'): number {
  return config.cache[audience === 'browser' ? 'serviceSeconds' : 'browserSeconds'];
}
