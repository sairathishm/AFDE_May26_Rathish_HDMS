import { NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import CreateTicket from './pages/CreateTicket.jsx';
import TicketList from './pages/TicketList.jsx';
import TicketDetails from './pages/TicketDetails.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-logo">🎫</span>
          <div>
            <h1>Helpdesk</h1>
            <p className="brand-sub">Ticket Management System</p>
          </div>
        </div>
        <nav className="app-nav">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/tickets">Tickets</NavLink>
          <NavLink to="/create">Create Ticket</NavLink>
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tickets" element={<TicketList />} />
          <Route path="/tickets/:id" element={<TicketDetails />} />
          <Route path="/create" element={<CreateTicket />} />
          <Route path="*" element={<div className="card">Page not found.</div>} />
        </Routes>
      </main>

      <footer className="app-footer">
        Phase 1 — Helpdesk Ticket Management System
      </footer>
    </div>
  );
}
