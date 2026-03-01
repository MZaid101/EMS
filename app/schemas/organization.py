from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from uuid import UUID
from datetime import datetime

# Shared properties
class OrganizationBase(BaseModel):
    name: str
    industry: Optional[str] = None
    settings: Optional[Dict[str, Any]] = {}

# Properties to receive via API on creation
class OrganizationCreate(OrganizationBase):
    pass

# Properties to receive via API on update
class OrganizationUpdate(BaseModel):
    name: Optional[str] = None
    industry: Optional[str] = None
    settings: Optional[Dict[str, Any]] = None

# Properties to return via API
class OrganizationInDBBase(OrganizationBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Organization(OrganizationInDBBase):
    pass
