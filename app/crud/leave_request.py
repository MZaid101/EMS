from sqlalchemy.orm import Session
from uuid import UUID
from typing import Optional, List

from app.models.leave_request import LeaveRequest
from app.schemas.leave_request import LeaveRequestCreate, LeaveRequestUpdate

def get_leave_request(db: Session, request_id: UUID) -> Optional[LeaveRequest]:
    return db.query(LeaveRequest).filter(LeaveRequest.id == request_id).first()

def get_multi_by_user(db: Session, user_id: UUID, skip: int = 0, limit: int = 100) -> List[LeaveRequest]:
    return db.query(LeaveRequest).filter(LeaveRequest.user_id == user_id).offset(skip).limit(limit).all()

def get_multi(db: Session, skip: int = 0, limit: int = 100, organization_id: Optional[UUID] = None) -> List[LeaveRequest]:
    query = db.query(LeaveRequest)
    if organization_id:
        from app.models.user import User
        query = query.join(User).filter(User.organization_id == organization_id)
    return query.offset(skip).limit(limit).all()

def create_leave_request(db: Session, obj_in: LeaveRequestCreate, user_id: UUID) -> LeaveRequest:
    db_obj = LeaveRequest(
        user_id=user_id,
        leave_type_id=obj_in.leave_type_id,
        start_date=obj_in.start_date,
        end_date=obj_in.end_date,
        reason=obj_in.reason,
        status="pending"
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_leave_status(db: Session, db_obj: LeaveRequest, status: str) -> LeaveRequest:
    db_obj.status = status
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def delete_leave_request(db: Session, db_obj: LeaveRequest) -> LeaveRequest:
    db.delete(db_obj)
    db.commit()
    return db_obj
