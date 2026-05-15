// Create Ticket page — controlled form with simple client-side validation.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CATEGORIES,
  PRIORITIES,
  TicketService,
} from '../services/ticketService.js';

const initialForm = {
  employee_name: '',
  department: '',
  issue_category: '',
  description: '',
  priority: 'Medium',
};

function validate(form) {
  const errors = {};
  if (!form.employee_name.trim()) errors.employee_name = 'Employee name is required.';
  if (!form.department.trim()) errors.department = 'Department is required.';
  if (!form.issue_category) errors.issue_category = 'Please pick a category.';
  if (!form.description.trim() || form.description.trim().length < 5) {
    errors.description = 'Description must be at least 5 characters.';
  }
  if (!PRIORITIES.includes(form.priority)) errors.priority = 'Pick a priority.';
  return errors;
}

export default function CreateTicket() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setSubmitting(true);
    try {
      const created = await TicketService.create(form);
      navigate(`/tickets/${created.ticket_id}`);
    } catch (err) {
      setServerError(err?.response?.data?.detail || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Create Ticket</h2>
      </div>

      <form className="card form" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <label>
            Employee Name *
            <input
              type="text"
              value={form.employee_name}
              onChange={update('employee_name')}
              className="input"
            />
            {errors.employee_name && (
              <span className="form-error">{errors.employee_name}</span>
            )}
          </label>

          <label>
            Department *
            <input
              type="text"
              value={form.department}
              onChange={update('department')}
              className="input"
            />
            {errors.department && (
              <span className="form-error">{errors.department}</span>
            )}
          </label>
        </div>

        <div className="form-row">
          <label>
            Issue Category *
            <select
              value={form.issue_category}
              onChange={update('issue_category')}
              className="input"
            >
              <option value="">-- Select a category --</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.issue_category && (
              <span className="form-error">{errors.issue_category}</span>
            )}
          </label>

          <label>
            Priority *
            <select
              value={form.priority}
              onChange={update('priority')}
              className="input"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            {errors.priority && (
              <span className="form-error">{errors.priority}</span>
            )}
          </label>
        </div>

        <label>
          Description *
          <textarea
            rows={5}
            value={form.description}
            onChange={update('description')}
            className="input"
            placeholder="Describe the issue in detail…"
          />
          {errors.description && (
            <span className="form-error">{errors.description}</span>
          )}
        </label>

        {serverError && <div className="form-error">{serverError}</div>}

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setForm(initialForm)}
            disabled={submitting}
          >
            Reset
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Create Ticket'}
          </button>
        </div>
      </form>
    </div>
  );
}
