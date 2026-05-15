# Helpdesk Ticket Management System — Phase 1

A full-stack capstone project that digitizes internal IT support requests. Employees can create tickets, support admins can manage and resolve them, and everyone can search the historical record.

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18 + Vite + Axios + React Router |
| Backend  | Python 3.14, FastAPI, Pydantic v2, SQLAlchemy 2 |
| Database | SQLite (default) — swap to PostgreSQL via one config line |

## Project Structure

```
helpdesk-ticket-system/
├── backend/
│   ├── main.py              FastAPI app entry point (CORS, exception handler, /stats)
│   ├── database.py          SQLAlchemy engine / session / get_db dependency
│   ├── models.py            Ticket ORM model
│   ├── schemas.py           Pydantic v2 schemas + Category/Priority/Status enums
│   ├── crud.py              Pure DB helpers (no HTTP)
│   ├── routers/
│   │   └── tickets.py       /tickets and /search routes
│   ├── services/
│   │   └── stats.py         Aggregations for the dashboard
│   └── requirements.txt     Pinned for Python 3.14.5
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── App.jsx          Layout + routes
│       ├── api.js           Axios instance
│       ├── styles.css       Plain CSS (no framework)
│       ├── components/      Badge, FilterBar, TicketCard
│       ├── pages/           Dashboard, CreateTicket, TicketList, TicketDetails
│       └── services/        ticketService.js + enum constants
└── README.md
```

## Prerequisites

- Python **3.14.5** (the project is pinned for this version)
- Node.js 18+ and npm

## Backend — Quick Start

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS / Linux:
source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`. Interactive Swagger docs are at `http://localhost:8000/docs`. On first launch the SQLite database `helpdesk.db` is created automatically.

## Frontend — Quick Start

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server starts on `http://localhost:5173` and is pre-configured to talk to the backend on `http://localhost:8000`. To point at a different backend, copy `.env.example` to `.env` and set `VITE_API_URL`.

## API Reference

Base URL: `http://localhost:8000`

| Method | Endpoint              | Description                              |
|--------|-----------------------|------------------------------------------|
| GET    | `/tickets`            | List all tickets (paginated)             |
| GET    | `/tickets/{id}`       | Retrieve a single ticket                 |
| POST   | `/tickets`            | Create a new ticket                      |
| PUT    | `/tickets/{id}`       | Update any subset of a ticket's fields   |
| DELETE | `/tickets/{id}`       | Delete a ticket                          |
| GET    | `/search`             | Search by keyword + filter by category/status/priority |
| GET    | `/stats`              | Aggregates for the dashboard             |
| GET    | `/health`             | Liveness probe                           |

### Example: Create a ticket

```bash
curl -X POST http://localhost:8000/tickets \
  -H "Content-Type: application/json" \
  -d '{
    "employee_name": "Asha Rao",
    "department": "Finance",
    "issue_category": "VPN Issue",
    "description": "Cannot connect to corporate VPN from home.",
    "priority": "High"
  }'
```

### Example: Search

```bash
# Keyword + filters all optional
curl "http://localhost:8000/search?keyword=vpn&status=Open&priority=High"
```

## Domain Reference

**Categories** — VPN Issue, Password Reset, Software Installation, Laptop Issue, Email Access, Network Connectivity, Hardware Request
**Priorities** — Low, Medium, High, Critical
**Statuses** — Open, In Progress, Resolved, Closed

## Database Schema

`tickets` table:

| Column            | Type     |
|-------------------|----------|
| ticket_id         | Integer (PK, autoincrement) |
| employee_name     | String   |
| department        | String   |
| issue_category    | String   |
| description       | Text     |
| priority          | String   |
| status            | String   |
| resolution_notes  | Text     |
| created_at        | DateTime |

## Switching to PostgreSQL

In `backend/database.py`, replace `SQLALCHEMY_DATABASE_URL` with:

```python
SQLALCHEMY_DATABASE_URL = "postgresql+psycopg://user:pass@localhost:5432/helpdesk"
```

…and add `psycopg[binary]>=3.2` to `backend/requirements.txt`.

## Pages

- **Dashboard** (`/`) — Total tickets, status breakdown, 5 most recent tickets
- **Create Ticket** (`/create`) — Validated form for raising a new ticket
- **Tickets** (`/tickets`) — Card grid with keyword/category/status/priority filters
- **Ticket Details** (`/tickets/:id`) — View and edit a ticket, add resolution notes, delete

## Notes / Future Phases

Phase 1 deliberately leaves out: authentication, notifications, AI/ML, analytics dashboards, semantic search, cloud deployment. The architecture supports them as follow-ons — `services/` is the natural home for future pipelines, semantic search adapters, or RAG integrations.

## Screenshots

Place your screenshots in a `screenshots/` folder at the project root, e.g.:

```
screenshots/
├── dashboard.png
├── create-ticket.png
├── ticket-list.png
├── ticket-details.png
└── swagger.png
```
