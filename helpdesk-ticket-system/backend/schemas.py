"""
Pydantic v2 schemas for request validation and response serialization.

Enumerates the allowed Categories, Priorities, and Statuses listed
in sections 7, 8, and 9 of the spec.
"""

from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class CategoryEnum(str, Enum):
    VPN_ISSUE = "VPN Issue"
    PASSWORD_RESET = "Password Reset"
    SOFTWARE_INSTALLATION = "Software Installation"
    LAPTOP_ISSUE = "Laptop Issue"
    EMAIL_ACCESS = "Email Access"
    NETWORK_CONNECTIVITY = "Network Connectivity"
    HARDWARE_REQUEST = "Hardware Request"


class PriorityEnum(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"
    CRITICAL = "Critical"


class StatusEnum(str, Enum):
    OPEN = "Open"
    IN_PROGRESS = "In Progress"
    RESOLVED = "Resolved"
    CLOSED = "Closed"


class TicketBase(BaseModel):
    """Shared ticket fields used by both create and update payloads."""

    employee_name: str = Field(..., min_length=1, max_length=150)
    department: str = Field(..., min_length=1, max_length=100)
    issue_category: CategoryEnum
    description: str = Field(..., min_length=5)
    priority: PriorityEnum = PriorityEnum.MEDIUM


class TicketCreate(TicketBase):
    """Body for POST /tickets — created tickets start as Open."""

    pass


class TicketUpdate(BaseModel):
    """Body for PUT /tickets/{id} — every field is optional."""

    employee_name: Optional[str] = Field(None, min_length=1, max_length=150)
    department: Optional[str] = Field(None, min_length=1, max_length=100)
    issue_category: Optional[CategoryEnum] = None
    description: Optional[str] = Field(None, min_length=5)
    priority: Optional[PriorityEnum] = None
    status: Optional[StatusEnum] = None
    resolution_notes: Optional[str] = None


class TicketOut(TicketBase):
    """Response model for a single ticket."""

    ticket_id: int
    status: StatusEnum
    resolution_notes: Optional[str] = None
    created_at: datetime

    # Pydantic v2: enable building the schema from ORM objects.
    model_config = ConfigDict(from_attributes=True)
