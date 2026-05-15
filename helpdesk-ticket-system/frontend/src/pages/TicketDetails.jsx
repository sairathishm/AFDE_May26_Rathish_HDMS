// Ticket Details page — view a single ticket and let admins edit
// status/priority/category/description and add resolution notes.

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Badge from '../components/Badge.jsx';
import {
  CATEGORIES,
  PRIORITIES,
  STATUSES,
  TicketService,
} from '../services/ticketService.js';

export default function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await TicketService.get(id);
      setTicket(data);
      setForm(data);
      setError(null);
    } catch (err) {
      setError(err?.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        employee_name: form.employee_name,
        department: form.department,
        issue_category: form.issue_category,
        description: form.description,
        priority: form.priority,
        status: form.status,
        resolution_notes: form.resolution_notes || null,
      };
      const updated = await TicketService.update(id, payload);
      setTicket(updated);
      setForm(updated);
      setEditing(false);
      setError(null);
    } catch (err) {
      setError(err?.response?.data?.detail || err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete ticket #${id}? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await TicketService.remove(id);
      navigate('/tickets');
    } catch (err) {
      setError(err?.response?.data?.detail || err.message);
      setDeleting(false);
    }
  };

  if (loading) return <div className="card">Loading ticket…</div>;
  if (error && !ticket) return <div className="card card-error">Error: {error}</div>;
  if (!ticket) return null;

  return (
    <div className="page">
      <div className="page-header">
        <h2>Ticket #{ticket.ticket_id}</h2>
        <div className="page-header-actions">
          {!editing && (
            <button className="btn btn-secondary" onClick={() => setEditing(true)}>
              Edit
            </button>
          )}
          <button className="btn btn-danger" onClick={remove} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>

      {error && <div className="card card-error">Error: {error}</div>}

      <div className="card">
        {!editing ? (
          <div className="ticket-detail">
            <div className="ticket-detail-row">
              <Badge kind="status" value={ticket.status} />
              <Badge kind="priority" value={ticket.priority} />
              <span className="muted">
                Created {new Date(ticket.created_at).toLocaleString()}
              </span>
            </div>

            <dl className="kv">
              <dt>Employee</dt><dd>{ticket.employee_name}</dd>
              <dt>Department</dt><dd>{ticket.department}</dd>
              <dt>Category</dt><dd>{ticket.issue_category}</dd>
              <dt>Description</dt><dd className="pre">{ticket.description}</dd>
              <dt>Resolution Notes</dt>
              <dd className="pre">
                {ticket.resolution_notes || <span className="muted">— none —</span>}
              </dd>
            </dl>
          </div>
        ) : (
          <div className="form">
            <div className="form-row">
              <label>
                Employee Name
                <input
                  value={form.employee_name}
                  onChange={update('employee_name')}
                  className="input"
                />
              </label>
              <label>
                Department
                <input
                  value={form.department}
                  onChange={update('department')}
                  className="input"
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Category
                <select
                  value={form.issue_category}
                  onChange={update('issue_category')}
                  className="input"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Priority
                <select
                  value={form.priority}
                  onChange={update('priority')}
                  className="input"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label>
                Status
                <select
                  value={form.status}
                  onChange={update('status')}
                  className="input"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              Description
              <textarea
                rows={4}
                value={form.description}
                onChange={update('description')}
                className="input"
              />
            </label>

            <label>
              Resolution Notes
              <textarea
                rows={4}
                value={form.resolution_notes || ''}
                onChange={update('resolution_notes')}
                className="input"
                placeholder="Add resolution details when the ticket is solved…"
              />
            </label>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setEditing(false);
                  setForm(ticket);
                }}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={save}
                disabled={saving}
              >
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
