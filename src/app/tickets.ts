export type Status = 'open' | 'in-progress' | 'closed';
export type Priority = 'urgent' | 'high' | 'normal' | 'low';
export type Ticket = {
  id: string;
  title: string;
  team: string;
  status: Status;
  priority: Priority;
  createdAt: string;
  detail: string;
};

const priorityWeight: Record<Priority, number> = { urgent: 0, high: 1, normal: 2, low: 3 };

export function selectTickets(
  tickets: Ticket[], query: string, status: Status | 'all', sort: 'newest' | 'priority',
): Ticket[] {
  const term = query.toLowerCase();
  return tickets.filter((ticket) => {
    const matchesQuery = [ticket.title, ticket.team, ticket.id].some(
      (value) => value.toLowerCase().includes(term),
    );
    return matchesQuery && (status === 'all' || ticket.status === status);
  }).sort((a, b) => {
    if (sort === 'priority') {
      return (priorityWeight[a.priority] || 3) - (priorityWeight[b.priority] || 3);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function countActive(tickets: Ticket[]): number {
  return tickets.filter((ticket) => ticket.status === 'open' || ticket.status === 'in-progress').length;
}

export function createTicket(tickets: Ticket[], title: string, now: Date): Ticket {
  return {
    id: 'RD-' + (1040 + tickets.length),
    title: title.trim(),
    team: 'Unassigned',
    status: 'open',
    priority: 'normal',
    createdAt: now.toISOString(),
    detail: 'No description was added.',
  };
}

export function setTicketStatus(tickets: Ticket[], id: string, status: Status): Ticket[] {
  return tickets.map((ticket) => ticket.id === id ? { ...ticket, status } : ticket);
}

export function readTickets(raw: string | null, fallback: Ticket[]): Ticket[] {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as Ticket[];
  } catch {
    return fallback;
  }
}
