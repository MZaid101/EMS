from sqlalchemy.orm import Session
from uuid import UUID
from typing import Optional, List
from datetime import datetime

from app.models.attendance import Attendance
from app.schemas.attendance import AttendanceCreate

def get_attendance(db: Session, attendance_id: UUID) -> Optional[Attendance]:
    return db.query(Attendance).filter(Attendance.id == attendance_id).first()

def get_attendance_by_user_date(db: Session, user_id: UUID, date_val: datetime.date) -> Optional[Attendance]:
    return db.query(Attendance).filter(
        Attendance.user_id == user_id, 
        Attendance.date == date_val
    ).first()

def get_multi_by_user(db: Session, user_id: UUID, skip: int = 0, limit: int = 100) -> List[Attendance]:
    return db.query(Attendance).filter(Attendance.user_id == user_id).offset(skip).limit(limit).all()

def get_multi(db: Session, skip: int = 0, limit: int = 100) -> List[Attendance]:
    return db.query(Attendance).offset(skip).limit(limit).all()

def check_in(db: Session, user_id: UUID) -> Attendance:
    now = datetime.utcnow()
    db_obj = Attendance(
        user_id=user_id,
        date=now.date(),
        check_in_time=now,
        current_status="checked-in"
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def check_out(db: Session, db_obj: Attendance) -> Attendance:
    db_obj.check_out_time = datetime.utcnow()
    db_obj.current_status = "checked-out"
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj
