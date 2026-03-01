from pydantic import BaseModel, EmailStr
from typing import Optional, Any
from uuid import UUID
from datetime import datetime

from app.schemas.organization import OrganizationInDBBase
from app.schemas.department import DepartmentInDBBase

# Shared properties
class UserBase(BaseModel):
    name: str
    email: EmailStr
    profile_image_url: Optional[str] = None
    organization_id: Optional[UUID] = None
    department_id: Optional[UUID] = None

# Properties to receive via API on creation
class UserCreate(UserBase):
    password: Optional[str] = None
    role: Optional[str] = "employee"

# Properties to receive via API on update
class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    profile_image_url: Optional[str] = None
    password: Optional[str] = None # For password resets natively 

# Properties to return via API
class UserInDBBase(UserBase):
    id: UUID
    role: str
    current_status: str
    requires_password_change: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class User(UserInDBBase):
    organization: Optional[OrganizationInDBBase] = None
    department: Optional[DepartmentInDBBase] = None

class UserInDB(UserInDBBase):
    password_hash: str

class UserStatusUpdate(BaseModel):
    status: str
