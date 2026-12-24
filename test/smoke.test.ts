import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { samples } from '../src/app/samples.ts';
import { createTicket, readTickets, selectTickets, setTicketStatus } from '../src/app/tickets.ts';
import { allowedStatusChanges, needsEscalation, teamForCategory } from '../src/app/queue-policy.ts';
import { invoiceTotal } from '../src/scenarios/billing-policy.ts';
import { canViewTicket } from '../src/scenarios/workspace-access.ts';
import { statusReport } from '../src/scenarios/diagnostics.ts';

test('filter, create, update, and restore tickets', () => {
  const visible = selectTickets(samples, 'Billing', 'open', 'newest');
  assert.equal(visible[0]?.id, 'RD-1039');
  const added = createTicket(samples, 'Device enrollment issue', new Date('2026-11-30T12:00:00Z'));
  assert.equal(added.status, 'open');
  const updated = setTicketStatus([added, ...samples], added.id, 'closed');
  assert.equal(updated[0].status, 'closed');
  assert.deepEqual(readTickets(JSON.stringify(updated), samples), updated);
});

test('access and diagnostics controls deny unrelated access and return an allowlisted shape', () => {
  const actor = { id: 'test-actor', memberships: [{ workspace: 'red', role: 'owner' as const }] };
  assert.equal(canViewTicket(actor, { workspace: 'blue', recordId: 'R-1' }), false);
  assert.deepEqual(statusReport({
    region: 'local', supportUrl: '/support', signingMaterial: 'fixture-value',
    cache: { browserSeconds: 0, serviceSeconds: 60 },
  }), { region: 'local', supportUrl: '/support' });
});

test('queue and billing controls work for representative inputs', () => {
  assert.equal(teamForCategory('account'), 'Workspace');
  assert.deepEqual(allowedStatusChanges('closed'), ['open']);
  const closedTicket = samples.find((ticket) => ticket.status === 'closed');
  assert.ok(closedTicket);
  assert.equal(needsEscalation(closedTicket, Date.parse('2026-12-31T00:00:00Z')), false);
  assert.equal(invoiceTotal([
    { kind: 'subscription', amountCents: 1000 },
    { kind: 'tax', amountCents: 100 },
  ]), 1100);
});

test('billing category tickets are assigned to Billing team queue', () => {
  assert.equal(teamForCategory('billing'), 'Billing');
  assert.equal(teamForCategory('account'), 'Workspace');
  assert.equal(teamForCategory('reporting'), 'Reporting');
  assert.equal(teamForCategory('general'), 'Unassigned');
});

test('all scenario modules load and are absent from the browser build', async () => {
  const scenarios = new URL('../src/scenarios/', import.meta.url);
  const sourceNames = await readdir(scenarios);
  assert.ok(sourceNames.length >= 5);
  for (const name of sourceNames) {
    await import(new URL(name, scenarios).href);
  }
  const dist = new URL('../dist/', import.meta.url);
  assert.deepEqual((await readdir(dist)).sort(), ['index.html', 'main.js', 'queue-policy.js', 'samples.js', 'style.css', 'tickets.js']);
  assert.match(await readFile(new URL('main.js', dist), 'utf8'), /from '\.\/tickets\.js'/);
});

test('the local server serves the interface and excludes scenario source', { timeout: 10000 }, async () => {
  const child = spawn(process.execPath, ['scripts/server.mjs'], {
    cwd: new URL('../', import.meta.url),
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  try {
    const [line] = await once(child.stdout!, 'data');
    const base = String(line).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    assert.ok(base);
    const index = await fetch(base);
    assert.equal(index.status, 200);
    assert.match(await index.text(), /Support queue/);
    for (const path of ['/main.js', '/queue-policy.js', '/samples.js', '/tickets.js', '/style.css']) {
      assert.equal((await fetch(base + path)).status, 200);
    }
    assert.equal((await fetch(base + '/src/scenarios/workspace-access.ts')).status, 404);
    assert.equal((await fetch(base + '/src/scenarios/billing-policy.ts')).status, 404);
  } finally {
    child.kill();
  }
});
