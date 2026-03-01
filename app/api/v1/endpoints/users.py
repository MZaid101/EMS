from typing import Any, List, Optional
import os
import shutil
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, File, UploadFile
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.api import dependencies

router = APIRouter()

@router.get("/", response_model=List[schemas.User])
def read_users(
    db: Session = Depends(dependencies.get_db),
    skip: int = 0,
    limit: int = 100,
    department_id: Optional[UUID] = None,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Retrieve users. Admin only. Managers only see their own organization's users.
    """
    org_id = None if current_user.email == "admin@ems.com" else current_user.organization_id
    users = crud.user.get_users(db, skip=skip, limit=limit, organization_id=org_id, department_id=department_id)
    return users

@router.post("/", response_model=schemas.User)
def create_user(
    *,
    db: Session = Depends(dependencies.get_db),
    user_in: schemas.UserCreate,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Create new user. Admin only.
    """
    if current_user.email != "admin@ems.com" and current_user.organization_id is None:
        raise HTTPException(
            status_code=400,
            detail="You must create an Organization first before adding employees.",
        )
        
    user = crud.user.get_user_by_email(db, email=user_in.email)
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this username already exists in the system.",
        )
        
    if current_user.email != "admin@ems.com":
        user_in.organization_id = current_user.organization_id
        
    user = crud.user.create_user(db, user=user_in)
    return user

@router.get("/me", response_model=schemas.User)
def read_user_me(
    current_user: models.User = Depends(dependencies.get_current_user_allow_pending),
) -> Any:
    """
    Get current user.
    """
    return current_user

@router.put("/me/status", response_model=schemas.User)
def update_user_status(
    *,
    db: Session = Depends(dependencies.get_db),
    status_update: schemas.UserStatusUpdate,
    current_user: models.User = Depends(dependencies.get_current_user),
) -> Any:
    """
    Update own status.
    """
    valid_statuses = ["Online", "Away", "In a Meeting", "Offline"]
    if status_update.status not in valid_statuses:
         raise HTTPException(status_code=400, detail="Invalid status.")
         
    current_user.current_status = status_update.status
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user

@router.get("/{user_id}", response_model=schemas.User)
def read_user_by_id(
    user_id: UUID,
    current_user: models.User = Depends(dependencies.get_current_user),
    db: Session = Depends(dependencies.get_db),
) -> Any:
    """
    Get a specific user by id.
    """
    user = crud.user.get_user(db, user_id=user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_user.id:
        return user
    if not dependencies.get_current_active_admin(db=db, current_user=current_user):
        raise HTTPException(
            status_code=403, detail="The user doesn't have enough privileges."
        )
    if current_user.email != "admin@ems.com" and user.organization_id != current_user.organization_id:
        raise HTTPException(
            status_code=403, detail="Not enough privileges to view this user."
        )
    return user

@router.put("/{user_id}", response_model=schemas.User)
def update_user(
    *,
    db: Session = Depends(dependencies.get_db),
    user_id: UUID,
    user_in: schemas.UserUpdate,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Update a user. Admin only.
    """
    user = crud.user.get_user(db, user_id=user_id)
    if not user:
        raise HTTPException(
            status_code=404,
            detail="The user with this username does not exist in the system",
        )
    if current_user.email != "admin@ems.com" and user.organization_id != current_user.organization_id:
        raise HTTPException(status_code=403, detail="Not enough privileges.")
        
    user = crud.user.update_user(db, db_user=user, user=user_in)
    return user

@router.delete("/{user_id}", response_model=schemas.User)
def delete_user(
    *,
    db: Session = Depends(dependencies.get_db),
    user_id: UUID,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Delete a user. Admin only.
    """
    user = crud.user.get_user(db, user_id=user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if current_user.email != "admin@ems.com" and user.organization_id != current_user.organization_id:
        raise HTTPException(status_code=403, detail="Not enough privileges.")
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account.")
        
    user = crud.user.delete_user(db, db_user=user)
    return user

@router.post("/{user_id}/profile-image", response_model=schemas.User)
def upload_profile_image(
    user_id: UUID,
    file: UploadFile = File(...),
    db: Session = Depends(dependencies.get_db),
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Upload a profile image for a specific user. Admin only.
    """
    user = crud.user.get_user(db, user_id=user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if current_user.email != "admin@ems.com" and user.organization_id != current_user.organization_id:
        raise HTTPException(status_code=403, detail="Not enough privileges.")
        
    # Save the file
    file_extension = file.filename.split(".")[-1]
    file_path = f"uploads/profiles/{user_id}.{file_extension}"
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Update user in DB
    user_update = schemas.UserUpdate(profile_image_url=f"/{file_path}")
    user = crud.user.update_user(db, db_user=user, user=user_update)
    
    return user
