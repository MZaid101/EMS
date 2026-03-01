from sqlalchemy.orm import Session
from uuid import UUID
from typing import Optional, List

from app.models.leave_type import LeaveType
from app.schemas.leave_type import LeaveTypeCreate, LeaveTypeUpdate

def get_leave_type(db: Session, leave_type_id: UUID) -> Optional[LeaveType]:
    return db.query(LeaveType).filter(LeaveType.id == leave_type_id).first()

def get_leave_types_by_organization(db: Session, organization_id: UUID, skip: int = 0, limit: int = 100) -> List[LeaveType]:
    return db.query(LeaveType).filter(LeaveType.organization_id == organization_id).offset(skip).limit(limit).all()

def create_leave_type(db: Session, leave_type: LeaveTypeCreate) -> LeaveType:
    db_leave_type = LeaveType(
        name=leave_type.name,
        is_paid=leave_type.is_paid,
        max_days_per_year=leave_type.max_days_per_year,
        organization_id=leave_type.organization_id
    )
    db.add(db_leave_type)
    db.commit()
    db.refresh(db_leave_type)
    return db_leave_type

def update_leave_type(db: Session, db_leave_type: LeaveType, leave_type: LeaveTypeUpdate) -> LeaveType:
    update_data = leave_type.model_dump(exclude_unset=True)
    for field in update_data:
        setattr(db_leave_type, field, update_data[field])
    db.add(db_leave_type)
    db.commit()
    db.refresh(db_leave_type)
    return db_leave_type

def delete_leave_type(db: Session, db_leave_type: LeaveType) -> LeaveType:
    db.delete(db_leave_type)
    db.commit()
    return db_leave_type
