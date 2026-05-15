"""
Lightweight stats helpers used by the /stats dashboard endpoint.
"""

from collections import Counter
from typing import Dict, List

from sqlalchemy.orm import Session

import models


def ticket_summary(db: Session) -> Dict[str, object]:
    """
    Return aggregate counts so the dashboard can render
    'total tickets', breakdowns by status/priority/category,
    and the 5 most recent tickets.
    """
    tickets: List[models.Ticket] = db.query(models.Ticket).all()

    by_status = Counter(t.status for t in tickets)
    by_priority = Counter(t.priority for t in tickets)
    by_category = Counter(t.issue_category for t in tickets)

    recent = (
        db.query(models.Ticket)
        .order_by(models.Ticket.created_at.desc())
        .limit(5)
        .all()
    )

    return {
        "total": len(tickets),
        "by_status": dict(by_status),
        "by_priority": dict(by_priority),
        "by_category": dict(by_category),
        "recent": [
            {
                "ticket_id": t.ticket_id,
                "employee_name": t.employee_name,
                "issue_category": t.issue_category,
                "priority": t.priority,
                "status": t.status,
                "created_at": t.created_at.isoformat(),
            }
            for t in recent
        ],
    }
