from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import date, datetime

# Shared properties
class AttendanceBase(BaseModel):
    user_id: UUID

# Properties to receive via API on creation
class AttendanceCreate(AttendanceBase):
    pass

# Properties to receive via API on update
class AttendanceUpdate(BaseModel):
    pass

# Properties to return via API
class AttendanceInDBBase(AttendanceBase):
    id: UUID
    date: date
    check_in_time: datetime
    check_out_time: Optional[datetime]
    current_status: str

    class Config:
        from_attributes = True

class Attendance(AttendanceInDBBase):
    pass

class AttendanceInDB(AttendanceInDBBase):
    pass
