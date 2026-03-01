from typing import Any, List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.api import dependencies

router = APIRouter()

@router.post("/", response_model=schemas.LeaveRequest)
def create_leave_request(
    *,
    db: Session = Depends(dependencies.get_db),
    leave_in: schemas.LeaveRequestCreate,
    current_user: models.User = Depends(dependencies.get_current_user),
) -> Any:
    """
    Create a new leave request.
    """
    # Fetch the leave type to validate it exists and belongs to the user's organization
    leave_type = crud.leave_type.get_leave_type(db, leave_type_id=leave_in.leave_type_id)
    if not leave_type:
        raise HTTPException(status_code=404, detail="Leave type not found.")
    if leave_type.organization_id != current_user.organization_id:
        raise HTTPException(status_code=400, detail="Invalid leave type for your organization.")

    request = crud.leave_request.create_leave_request(
        db, obj_in=leave_in, user_id=current_user.id
    )
    return request

@router.get("/", response_model=List[schemas.LeaveRequest])
def read_my_leave_requests(
    db: Session = Depends(dependencies.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(dependencies.get_current_user),
) -> Any:
    """
    Get leave requests for the current user.
    """
    requests = crud.leave_request.get_multi_by_user(
        db, user_id=current_user.id, skip=skip, limit=limit
    )
    return requests

@router.get("/all", response_model=List[schemas.LeaveRequest])
def read_all_leave_requests(
    db: Session = Depends(dependencies.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Get all leave requests. Admin only. Managers see only their organization's requests.
    """
    org_id = None if current_user.email == "admin@ems.com" else current_user.organization_id
    requests = crud.leave_request.get_multi(db, skip=skip, limit=limit, organization_id=org_id)
    return requests

@router.put("/{request_id}/status", response_model=schemas.LeaveRequest)
def update_leave_status(
    *,
    db: Session = Depends(dependencies.get_db),
    request_id: UUID,
    status_update: schemas.LeaveRequestUpdate,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Update the status of a leave request (approve/reject). Admin only.
    """
    if status_update.status not in ["approved", "rejected", "pending"]:
         raise HTTPException(status_code=400, detail="Invalid status update.")

    request = crud.leave_request.get_leave_request(db, request_id=request_id)
    if not request:
        raise HTTPException(status_code=404, detail="Leave request not found.")
        
    # Check if this manager is allowed to update requests from this user's organization
    request_user = crud.user.get_user(db, user_id=request.user_id)
    if current_user.email != "admin@ems.com" and request_user.organization_id != current_user.organization_id:
        raise HTTPException(status_code=403, detail="Not enough privileges.")
    
    request = crud.leave_request.update_leave_status(db, db_obj=request, status=status_update.status)
    return request

@router.delete("/{request_id}", response_model=schemas.LeaveRequest)
def delete_leave_request(
    *,
    db: Session = Depends(dependencies.get_db),
    request_id: UUID,
    current_user: models.User = Depends(dependencies.get_current_user),
) -> Any:
    """
    Delete a pending leave request (current user only).
    """
    request = crud.leave_request.get_leave_request(db, request_id=request_id)
    if not request:
        raise HTTPException(status_code=404, detail="Leave request not found.")
    
    if request.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    if request.status != "pending":
         raise HTTPException(status_code=400, detail="Cannot delete process leave request.")
         
    request = crud.leave_request.delete_leave_request(db, db_obj=request)
    return request
