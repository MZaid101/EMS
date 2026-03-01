from typing import Any, List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.api import dependencies

router = APIRouter()

@router.post("/", response_model=schemas.LeaveType)
def create_leave_type(
    *,
    db: Session = Depends(dependencies.get_db),
    leave_type_in: schemas.LeaveTypeCreate,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Create a new LeaveType. Manager only.
    """
    if current_user.email != "admin@ems.com" and current_user.organization_id != leave_type_in.organization_id:
        raise HTTPException(status_code=403, detail="Not enough privileges to create leave type for this organization.")
        
    leave_type = crud.leave_type.create_leave_type(db, leave_type=leave_type_in)
    return leave_type

@router.get("/organization/{org_id}", response_model=List[schemas.LeaveType])
def read_leave_types(
    org_id: UUID,
    db: Session = Depends(dependencies.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(dependencies.get_current_user),
) -> Any:
    """
    List all LeaveTypes in an organization. Available to all employees in the organization.
    """
    if current_user.email != "admin@ems.com" and current_user.organization_id != org_id:
        raise HTTPException(status_code=403, detail="Not enough privileges.")
        
    leave_types = crud.leave_type.get_leave_types_by_organization(db, organization_id=org_id, skip=skip, limit=limit)
    return leave_types

@router.put("/{leave_type_id}", response_model=schemas.LeaveType)
def update_leave_type(
    *,
    db: Session = Depends(dependencies.get_db),
    leave_type_id: UUID,
    leave_type_in: schemas.LeaveTypeUpdate,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Update a LeaveType.
    """
    leave_type = crud.leave_type.get_leave_type(db, leave_type_id=leave_type_id)
    if not leave_type:
        raise HTTPException(status_code=404, detail="LeaveType not found.")
        
    if current_user.email != "admin@ems.com" and current_user.organization_id != leave_type.organization_id:
        raise HTTPException(status_code=403, detail="Not enough privileges.")
        
    leave_type = crud.leave_type.update_leave_type(db, db_leave_type=leave_type, leave_type=leave_type_in)
    return leave_type

@router.delete("/{leave_type_id}", response_model=schemas.LeaveType)
def delete_leave_type(
    *,
    db: Session = Depends(dependencies.get_db),
    leave_type_id: UUID,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Delete a LeaveType.
    """
    leave_type = crud.leave_type.get_leave_type(db, leave_type_id=leave_type_id)
    if not leave_type:
        raise HTTPException(status_code=404, detail="LeaveType not found.")
        
    if current_user.email != "admin@ems.com" and current_user.organization_id != leave_type.organization_id:
        raise HTTPException(status_code=403, detail="Not enough privileges.")
        
    leave_type = crud.leave_type.delete_leave_type(db, db_leave_type=leave_type)
    return leave_type
