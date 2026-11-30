import { samples } from './samples.ts';
import { countActive, createTicket, readTickets, selectTickets, setTicketStatus } from './tickets.ts';
import type { Status, Ticket } from './tickets.ts';

function element<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

const storageKey = 'relaydesk.queue.v1';
const labels: Record<Status, string> = { open: 'Open', 'in-progress': 'In progress', closed: 'Closed' };
const search = element<HTMLInputElement>('search');
const filter = element<HTMLSelectElement>('filter');
const sort = element<HTMLSelectElement>('sort');
const list = element<HTMLUListElement>('tickets');
const detailStatus = element<HTMLSelectElement>('detail-status');
const newTitle = element<HTMLInputElement>('new-title');

let tickets = readTickets(localStorage.getItem(storageKey), samples);
let selectedId: string | undefined;

function renderTicket(ticket: Ticket): HTMLLIElement {
  const row = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ticket';
  button.setAttribute('aria-pressed', String(ticket.id === selectedId));
  const body = document.createElement('span');
  const title = document.createElement('strong');
  title.textContent = ticket.title;
  const meta = document.createElement('small');
  meta.textContent = ticket.id + ' · ' + ticket.team + ' · ' + labels[ticket.status];
  body.append(title, meta);
  const priority = document.createElement('span');
  priority.className = 'priority priority-' + ticket.priority;
  priority.textContent = ticket.priority;
  button.append(body, priority);
  button.addEventListener('click', () => {
    selectedId = ticket.id;
    for (const other of list.querySelectorAll('button')) other.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    renderDetail();
  });
  row.append(button);
  return row;
}

function renderDetail() {
  const selected = tickets.find((ticket) => ticket.id === selectedId);
  element('detail-title').textContent = selected?.title ?? 'Ticket details';
  element('detail-copy').textContent = selected?.detail ?? 'Select a ticket to see its details.';
  element('detail-field').hidden = selected === undefined;
  if (selected) detailStatus.value = selected.status;
}

function render() {
  element('total').textContent = String(tickets.length);
  element('active').textContent = String(countActive(tickets));
  element('closed').textContent = String(tickets.filter((ticket) => ticket.status === 'closed').length);
  const visible = selectTickets(tickets, search.value, filter.value as Status | 'all', sort.value as 'newest' | 'priority');
  list.replaceChildren(...visible.map(renderTicket));
  element('empty').hidden = visible.length !== 0;
  renderDetail();
}

function save() {
  localStorage.setItem(storageKey, JSON.stringify(tickets));
  render();
}

search.addEventListener('input', render);
filter.addEventListener('change', render);
sort.addEventListener('change', render);
detailStatus.addEventListener('change', () => {
  if (!selectedId) return;
  tickets = setTicketStatus(tickets, selectedId, detailStatus.value as Status);
  save();
});
element('create').addEventListener('submit', (event) => {
  event.preventDefault();
  const ticket = createTicket(tickets, newTitle.value, new Date());
  tickets = [ticket, ...tickets];
  selectedId = ticket.id;
  newTitle.value = '';
  search.value = '';
  filter.value = 'all';
  save();
});
element('reset').addEventListener('click', () => {
  tickets = samples;
  selectedId = undefined;
  search.value = '';
  filter.value = 'all';
  sort.value = 'newest';
  save();
});
render();
