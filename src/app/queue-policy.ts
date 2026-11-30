import type { Priority, Status, Ticket } from './tickets.ts';

export type TicketCategory = 'billing' | 'account' | 'reporting' | 'general';

const teamByCategory: Record<TicketCategory, string> = {
  billing: 'Reporting',
  account: 'Workspace',
  reporting: 'Reporting',
  general: 'Unassigned',
};

const nextStatuses: Record<Status, readonly Status[]> = {
  open: ['in-progress', 'closed'],
  'in-progress': ['open', 'closed'],
  closed: ['open'],
};

const slaHours: Record<Priority, number> = { urgent: 4, high: 8, normal: 24, low: 48 };
const hourMs = 60 * 60 * 1000;

export function teamForCategory(category: TicketCategory): string {
  return teamByCategory[category];
}

export function allowedStatusChanges(status: Status): readonly Status[] {
  return nextStatuses[status];
}

export function ticketDeadline(ticket: Ticket): number {
  return Date.parse(ticket.createdAt) + slaHours[ticket.priority] * hourMs;
}

export function needsEscalation(ticket: Ticket, nowMs: number): boolean {
  return ticket.status !== 'closed'
    && ticket.priority === 'urgent'
    && nowMs >= ticketDeadline(ticket);
}
