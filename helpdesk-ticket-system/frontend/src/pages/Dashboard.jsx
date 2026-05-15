// Dashboard page: pulls /stats once on mount and renders summary tiles
// plus the 5 most-recent tickets.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../components/Badge.jsx';
import { TicketService } from '../services/ticketService.js';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    TicketService.stats()
      .then((data) => alive && setStats(data))
      .catch((err) =>
        alive && setError(err?.response?.data?.detail || err.message),
      )
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  if (loading) return <div className="card">Loading dashboard…</div>;
  if (error) return <div className="card card-error">Error: {error}</div>;
  if (!stats) return null;

  const byStatus = stats.by_status || {};

  return (
    <div className="page">
      <div className="page-header">
        <h2>Dashboard</h2>
        <Link to="/create" className="btn btn-primary">+ New Ticket</Link>
      </div>

      <div className="stat-grid">
        <div className="stat-tile">
          <div className="stat-label">Total Tickets</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Open</div>
          <div className="stat-value">{byStatus['Open'] || 0}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">In Progress</div>
          <div className="stat-value">{byStatus['In Progress'] || 0}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Resolved</div>
          <div className="stat-value">{byStatus['Resolved'] || 0}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Closed</div>
          <div className="stat-value">{byStatus['Closed'] || 0}</div>
        </div>
      </div>

      <div className="card">
        <h3>Recent Tickets</h3>
        {stats.recent.length === 0 ? (
          <p className="muted">No tickets yet — create one to get started.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Employee</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent.map((t) => (
                <tr key={t.ticket_id}>
                  <td><Link to={`/tickets/${t.ticket_id}`}>#{t.ticket_id}</Link></td>
                  <td>{t.employee_name}</td>
                  <td>{t.issue_category}</td>
                  <td><Badge kind="priority" value={t.priority} /></td>
                  <td><Badge kind="status" value={t.status} /></td>
                  <td>{new Date(t.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
