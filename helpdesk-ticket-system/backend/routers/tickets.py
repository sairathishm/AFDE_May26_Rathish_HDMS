"""
/tickets and /search routes.

All HTTP-level concerns live here. Persistence is delegated to crud.py.
"""

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

import crud
import schemas
from database import get_db

router = APIRouter(tags=["tickets"])


@router.get("/tickets", response_model=List[schemas.TicketOut])
def list_tickets(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    """Return all tickets (paginated)."""
    return crud.get_tickets(db, skip=skip, limit=limit)


@router.get("/tickets/{ticket_id}", response_model=schemas.TicketOut)
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    """Return a single ticket by id."""
    db_ticket = crud.get_ticket(db, ticket_id)
    if db_ticket is None:
        raise HTTPException(status_code=404, detail=f"Ticket {ticket_id} not found")
    return db_ticket


@router.post(
    "/tickets",
    response_model=schemas.TicketOut,
    status_code=status.HTTP_201_CREATED,
)
def create_ticket(ticket: schemas.TicketCreate, db: Session = Depends(get_db)):
    """Create a new support ticket. Always starts in status Open."""
    return crud.create_ticket(db, ticket)


@router.put("/tickets/{ticket_id}", response_model=schemas.TicketOut)
def update_ticket(
    ticket_id: int,
    ticket_update: schemas.TicketUpdate,
    db: Session = Depends(get_db),
):
    """Update any subset of fields on an existing ticket."""
    db_ticket = crud.update_ticket(db, ticket_id, ticket_update)
    if db_ticket is None:
        raise HTTPException(status_code=404, detail=f"Ticket {ticket_id} not found")
    return db_ticket


@router.delete("/tickets/{ticket_id}", status_code=status.HTTP_200_OK)
def delete_ticket(ticket_id: int, db: Session = Depends(get_db)):
    """Delete a ticket. Returns 404 if it doesn't exist."""
    deleted = crud.delete_ticket(db, ticket_id)
    if not deleted:
        raise HTTPException(status_code=404, detail=f"Ticket {ticket_id} not found")
    return {"detail": f"Ticket {ticket_id} deleted successfully"}


@router.get("/search", response_model=List[schemas.TicketOut])
def search_tickets(
    keyword: Optional[str] = Query(None, description="Free-text search across text fields"),
    category: Optional[schemas.CategoryEnum] = Query(None),
    status_filter: Optional[schemas.StatusEnum] = Query(None, alias="status"),
    priority: Optional[schemas.PriorityEnum] = Query(None),
    db: Session = Depends(get_db),
):
    """Search tickets by keyword and/or filter by category/status/priority."""
    return crud.search_tickets(
        db,
        keyword=keyword,
        category=category.value if category else None,
        status=status_filter.value if status_filter else None,
        priority=priority.value if priority else None,
    )
