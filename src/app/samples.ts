import type { Ticket } from './tickets.ts';

export const samples: Ticket[] = [
  { id: 'RD-1039', title: 'Invoice download stalls', team: 'Billing', status: 'open', priority: 'high',
    createdAt: '2026-11-28T14:30:00Z', detail: 'The invoice page stays on the loading screen after clicking Download.' },
  { id: 'RD-1038', title: 'Team invitations are stuck', team: 'Workspace', status: 'in-progress', priority: 'urgent',
    createdAt: '2026-11-28T11:10:00Z', detail: 'Several team invitations have been pending since yesterday.' },
  { id: 'RD-1037', title: 'Add a weekly activity summary', team: 'Reporting', status: 'open', priority: 'normal',
    createdAt: '2026-11-27T10:15:00Z', detail: 'The support team would like a weekly digest organized by queue.' },
  { id: 'RD-1036', title: 'Update help center links', team: 'Documentation', status: 'closed', priority: 'low',
    createdAt: '2026-11-26T17:20:00Z', detail: 'Several saved links in the onboarding checklist lead to old articles.' },
  { id: 'RD-1035', title: 'Export uses the wrong time zone', team: 'Reporting', status: 'in-progress', priority: 'normal',
    createdAt: '2026-11-26T09:45:00Z', detail: 'Exported timestamps appear in UTC after setting a workspace time zone.' },
  { id: 'RD-1034', title: 'Account preferences fail to load', team: 'Workspace', status: 'open', priority: 'high',
    createdAt: '2026-11-25T15:35:00Z', detail: 'The account preferences screen sometimes opens blank.' },
];
