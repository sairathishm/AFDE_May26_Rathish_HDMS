"""
CRUD helpers — keep DB access isolated from HTTP concerns.
"""

from typing import List, Optional

from sqlalchemy import or_
from sqlalchemy.orm import Session

import models
import schemas


def get_ticket(db: Session, ticket_id: int) -> Optional[models.Ticket]:
    return db.query(models.Ticket).filter(models.Ticket.ticket_id == ticket_id).first()


def get_tickets(db: Session, skip: int = 0, limit: int = 100) -> List[models.Ticket]:
    return (
        db.query(models.Ticket)
        .order_by(models.Ticket.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def create_ticket(db: Session, ticket: schemas.TicketCreate) -> models.Ticket:
    db_ticket = models.Ticket(
        employee_name=ticket.employee_name,
        department=ticket.department,
        issue_category=ticket.issue_category.value,
        description=ticket.description,
        priority=ticket.priority.value,
        status=schemas.StatusEnum.OPEN.value,
    )
    db.add(db_ticket)
    db.commit()
    db.refresh(db_ticket)
    return db_ticket


def update_ticket(
    db: Session, ticket_id: int, ticket_update: schemas.TicketUpdate
) -> Optional[models.Ticket]:
    db_ticket = get_ticket(db, ticket_id)
    if db_ticket is None:
        return None

    # Only apply fields explicitly provided by the client.
    update_data = ticket_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        # Convert Enum members to their str value before persisting.
        if hasattr(value, "value"):
            value = value.value
        setattr(db_ticket, field, value)

    db.commit()
    db.refresh(db_ticket)
    return db_ticket


def delete_ticket(db: Session, ticket_id: int) -> bool:
    db_ticket = get_ticket(db, ticket_id)
    if db_ticket is None:
        return False
    db.delete(db_ticket)
    db.commit()
    return True


def search_tickets(
    db: Session,
    keyword: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
) -> List[models.Ticket]:
    """Combined keyword + filter search for GET /search."""
    query = db.query(models.Ticket)

    if keyword:
        like_pattern = f"%{keyword}%"
        query = query.filter(
            or_(
                models.Ticket.employee_name.ilike(like_pattern),
                models.Ticket.department.ilike(like_pattern),
                models.Ticket.description.ilike(like_pattern),
                models.Ticket.resolution_notes.ilike(like_pattern),
            )
        )

    if category:
        query = query.filter(models.Ticket.issue_category == category)
    if status:
        query = query.filter(models.Ticket.status == status)
    if priority:
        query = query.filter(models.Ticket.priority == priority)

    return query.order_by(models.Ticket.created_at.desc()).all()
