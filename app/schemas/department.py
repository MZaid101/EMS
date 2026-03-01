from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime

# Shared properties
class DepartmentBase(BaseModel):
    name: str
    organization_id: UUID

# Properties to receive via API on creation
class DepartmentCreate(DepartmentBase):
    pass

# Properties to receive via API on update
class DepartmentUpdate(BaseModel):
    name: Optional[str] = None

# Properties to return via API
class DepartmentInDBBase(DepartmentBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Department(DepartmentInDBBase):
    pass
