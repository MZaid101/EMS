from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import date, datetime
from app.schemas.leave_type import LeaveTypeInDBBase

# Shared properties
class LeaveRequestBase(BaseModel):
    start_date: date
    end_date: date
    reason: str
    leave_type_id: UUID

# Properties to receive via API on creation
class LeaveRequestCreate(LeaveRequestBase):
    pass

# Properties to receive via API on update
class LeaveRequestUpdate(BaseModel):
    status: str

# Properties to return via API
class LeaveRequestInDBBase(LeaveRequestBase):
    id: UUID
    user_id: UUID
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class LeaveRequest(LeaveRequestInDBBase):
    leave_type: Optional[LeaveTypeInDBBase] = None

class LeaveRequestInDB(LeaveRequestInDBBase):
    pass
