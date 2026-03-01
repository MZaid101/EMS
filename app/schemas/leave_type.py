from pydantic import BaseModel
from typing import Optional
from uuid import UUID

# Shared properties
class LeaveTypeBase(BaseModel):
    name: str
    is_paid: bool = False
    max_days_per_year: int = 0
    organization_id: UUID

# Properties to receive via API on creation
class LeaveTypeCreate(LeaveTypeBase):
    pass

# Properties to receive via API on update
class LeaveTypeUpdate(BaseModel):
    name: Optional[str] = None
    is_paid: Optional[bool] = None
    max_days_per_year: Optional[int] = None

# Properties to return via API
class LeaveTypeInDBBase(LeaveTypeBase):
    id: UUID

    class Config:
        from_attributes = True

class LeaveType(LeaveTypeInDBBase):
    pass
