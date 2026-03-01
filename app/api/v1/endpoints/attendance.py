from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from app import crud, models, schemas
from app.api import dependencies

router = APIRouter()

@router.post("/check-in", response_model=schemas.Attendance)
def check_in(
    *,
    db: Session = Depends(dependencies.get_db),
    current_user: models.User = Depends(dependencies.get_current_user),
) -> Any:
    """
    Log a check-in time for the current user.
    """
    now_date = datetime.utcnow().date()
    existing_record = crud.attendance.get_attendance_by_user_date(
        db, user_id=current_user.id, date_val=now_date
    )
    if existing_record:
        if existing_record.current_status == "checked-in":
            raise HTTPException(status_code=400, detail="User is already checked in today.")
        else:
             raise HTTPException(status_code=400, detail="User has already checked out today.")

    record = crud.attendance.check_in(db, user_id=current_user.id)
    return record

@router.put("/check-out", response_model=schemas.Attendance)
def check_out(
    *,
    db: Session = Depends(dependencies.get_db),
    current_user: models.User = Depends(dependencies.get_current_user),
) -> Any:
    """
    Log a check-out time for the current user.
    """
    now_date = datetime.utcnow().date()
    existing_record = crud.attendance.get_attendance_by_user_date(
        db, user_id=current_user.id, date_val=now_date
    )
    
    if not existing_record:
        raise HTTPException(status_code=404, detail="No check-in record found for today.")
    
    if existing_record.current_status == "checked-out":
         raise HTTPException(status_code=400, detail="User is already checked out today.")

    record = crud.attendance.check_out(db, db_obj=existing_record)
    return record

@router.get("/", response_model=List[schemas.Attendance])
def read_my_attendance(
    db: Session = Depends(dependencies.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(dependencies.get_current_user),
) -> Any:
    """
    Retrieve current user's attendance history.
    """
    records = crud.attendance.get_multi_by_user(
        db, user_id=current_user.id, skip=skip, limit=limit
    )
    return records

@router.get("/all", response_model=List[schemas.Attendance])
def read_all_attendance(
    db: Session = Depends(dependencies.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Retrieve all attendance records. Admin only.
    """
    records = crud.attendance.get_multi(db, skip=skip, limit=limit)
    return records
