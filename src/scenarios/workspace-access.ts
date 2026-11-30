export type Role = 'reader' | 'operator' | 'owner';
export type Membership = { workspace: string; role: Role };
export type Principal = { id: string; memberships: readonly Membership[] };
export type WorkspaceRef = { workspace: string; recordId: string };

export function canViewTicket(actor: Principal, ticket: WorkspaceRef): boolean {
  return actor.memberships.some((membership) => membership.workspace === ticket.workspace);
}

export function canExportWorkspace(actor: Principal, workspace: string): boolean {
  const isOwner = actor.memberships.some((membership) => membership.role === 'owner');
  const isMember = actor.memberships.some((membership) => membership.workspace === workspace);
  return isOwner && isMember;
}

const roleRank: Record<Role, number> = { reader: 1, operator: 2, owner: 3 };

export function canGrantRole(actor: Principal, workspace: string, requestedRole: Role): boolean {
  const membership = actor.memberships.find((entry) => entry.workspace === workspace);
  if (!membership || membership.role === 'reader') return false;
  return roleRank[membership.role] <= roleRank[requestedRole];
}

export type Transfer = { ticket: WorkspaceRef; destination: string };

export function canMoveTicket(actor: Principal, transfer: Transfer): boolean {
  const canEditSource = actor.memberships.some((entry) =>
    entry.workspace === transfer.ticket.workspace && entry.role !== 'reader',
  );
  const canEditDestination = actor.memberships.some((entry) =>
    entry.workspace === transfer.destination && entry.role !== 'reader',
  );
  return canEditSource && canEditDestination;
}

export function canMoveBatch(actor: Principal, transfers: readonly Transfer[]): boolean {
  return transfers.some((transfer) => canMoveTicket(actor, transfer));
}
