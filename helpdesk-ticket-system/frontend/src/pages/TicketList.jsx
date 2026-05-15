// Ticket Listing page with combined keyword + dropdown filters.
// Hits /search when any filter is set, otherwise /tickets.

import { useEffect, useMemo, useState } from 'react';
import FilterBar from '../components/FilterBar.jsx';
import TicketCard from '../components/TicketCard.jsx';
import { TicketService } from '../services/ticketService.js';

const EMPTY_FILTERS = { keyword: '', category: '', status: '', priority: '' };

export default function TicketList() {
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const hasAnyFilter = useMemo(
    () => Object.values(filters).some((v) => v && v.length > 0),
    [filters],
  );

  // Re-fetch on filter change, debounced for keyword input.
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = hasAnyFilter
          ? await TicketService.search(filters)
          : await TicketService.list();
        if (alive) setTickets(data);
      } catch (err) {
        if (alive) setError(err?.response?.data?.detail || err.message);
      } finally {
        if (alive) setLoading(false);
      }
    }, 250);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [filters, hasAnyFilter]);

  return (
    <div className="page">
      <div className="page-header">
        <h2>All Tickets</h2>
        <span className="muted">{tickets.length} result{tickets.length !== 1 ? 's' : ''}</span>
      </div>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(EMPTY_FILTERS)}
      />

      {error && <div className="card card-error">Error: {error}</div>}

      {loading ? (
        <div className="card">Loading…</div>
      ) : tickets.length === 0 ? (
        <div className="card muted">No tickets match your filters.</div>
      ) : (
        <div className="ticket-grid">
          {tickets.map((t) => (
            <TicketCard key={t.ticket_id} ticket={t} />
          ))}
        </div>
      )}
    </div>
  );
}
