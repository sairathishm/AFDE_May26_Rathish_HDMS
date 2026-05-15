// Card representation of a single ticket used on listing screens.

import { Link } from 'react-router-dom';
import Badge from './Badge.jsx';

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString();
}

export default function TicketCard({ ticket }) {
  return (
    <Link to={`/tickets/${ticket.ticket_id}`} className="ticket-card">
      <div className="ticket-card-header">
        <span className="ticket-id">#{ticket.ticket_id}</span>
        <Badge kind="priority" value={ticket.priority} />
        <Badge kind="status" value={ticket.status} />
      </div>
      <h3 className="ticket-card-title">{ticket.issue_category}</h3>
      <p className="ticket-card-desc">{ticket.description}</p>
      <div className="ticket-card-meta">
        <span>{ticket.employee_name} · {ticket.department}</span>
        <span>{formatDate(ticket.created_at)}</span>
      </div>
    </Link>
  );
}
