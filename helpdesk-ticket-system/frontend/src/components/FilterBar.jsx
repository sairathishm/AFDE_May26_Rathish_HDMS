// Reusable filter row used by TicketList. Keeps state in the parent
// so the parent can re-fetch when any control changes.

import { CATEGORIES, PRIORITIES, STATUSES } from '../services/ticketService.js';

export default function FilterBar({ filters, onChange, onClear }) {
  const update = (field, value) => onChange({ ...filters, [field]: value });

  return (
    <div className="filter-bar">
      <input
        type="text"
        placeholder="Search keyword..."
        value={filters.keyword || ''}
        onChange={(e) => update('keyword', e.target.value)}
        className="input"
      />

      <select
        value={filters.category || ''}
        onChange={(e) => update('category', e.target.value)}
        className="input"
      >
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <select
        value={filters.status || ''}
        onChange={(e) => update('status', e.target.value)}
        className="input"
      >
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <select
        value={filters.priority || ''}
        onChange={(e) => update('priority', e.target.value)}
        className="input"
      >
        <option value="">All priorities</option>
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>

      <button type="button" className="btn btn-ghost" onClick={onClear}>
        Clear
      </button>
    </div>
  );
}
