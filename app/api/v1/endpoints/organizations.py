from typing import Any, List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.api import dependencies

router = APIRouter()

@router.post("/", response_model=schemas.Organization)
def create_organization(
    *,
    db: Session = Depends(dependencies.get_db),
    org_in: schemas.OrganizationCreate,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Create an organization. If the user is a Manager who doesn't have an organization yet,
    they will be assigned as its admin.
    """
    if current_user.email != "admin@ems.com" and current_user.organization_id is not None:
        raise HTTPException(
            status_code=400,
            detail="You already belong to an organization.",
        )
        
    organization = crud.organization.create_organization(db, organization=org_in)
    
    # Assign the current user to this new organization
    if current_user.email != "admin@ems.com":
        user_update = schemas.UserUpdate(organization_id=str(organization.id)) # Might need raw ORM update
        current_user.organization_id = organization.id
        db.add(current_user)
        db.commit()
        db.refresh(current_user)
        
    return organization

@router.get("/", response_model=List[schemas.Organization])
def read_organizations(
    db: Session = Depends(dependencies.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Retrieve all organizations. Only allowed for global admin.
    """
    if current_user.email != "admin@ems.com":
        raise HTTPException(status_code=403, detail="Not enough privileges to list all organizations.")
    
    organizations = crud.organization.get_organizations(db, skip=skip, limit=limit)
    return organizations

@router.get("/me", response_model=schemas.Organization)
def read_my_organization(
    db: Session = Depends(dependencies.get_db),
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Get the organization of the current logged-in Manager.
    """
    if not current_user.organization_id:
        raise HTTPException(status_code=404, detail="You do not belong to any organization.")
        
    organization = crud.organization.get_organization(db, organization_id=current_user.organization_id)
    return organization

# --- Department Management under Organization ---

@router.post("/{org_id}/departments", response_model=schemas.Department)
def create_department(
    *,
    db: Session = Depends(dependencies.get_db),
    org_id: UUID,
    dept_in: schemas.DepartmentCreate,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Create a new department under an organization. Manager only.
    """
    if current_user.email != "admin@ems.com" and current_user.organization_id != org_id:
        raise HTTPException(status_code=403, detail="Not enough privileges.")
        
    dept_in.organization_id = org_id
    department = crud.department.create_department(db, department=dept_in)
    return department

@router.get("/{org_id}/departments", response_model=List[schemas.Department])
def read_departments(
    org_id: UUID,
    db: Session = Depends(dependencies.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    List all departments in an organization.
    """
    if current_user.email != "admin@ems.com" and current_user.organization_id != org_id:
        raise HTTPException(status_code=403, detail="Not enough privileges.")
        
    departments = crud.department.get_departments_by_organization(db, organization_id=org_id, skip=skip, limit=limit)
    return departments

@router.put("/departments/{dept_id}", response_model=schemas.Department)
def update_department(
    *,
    db: Session = Depends(dependencies.get_db),
    dept_id: UUID,
    dept_in: schemas.DepartmentUpdate,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Update a department.
    """
    department = crud.department.get_department(db, department_id=dept_id)
    if not department:
        raise HTTPException(status_code=404, detail="Department not found.")
        
    if current_user.email != "admin@ems.com" and current_user.organization_id != department.organization_id:
        raise HTTPException(status_code=403, detail="Not enough privileges.")
        
    department = crud.department.update_department(db, db_department=department, department=dept_in)
    return department

@router.delete("/departments/{dept_id}", response_model=schemas.Department)
def delete_department(
    *,
    db: Session = Depends(dependencies.get_db),
    dept_id: UUID,
    current_user: models.User = Depends(dependencies.get_current_active_admin),
) -> Any:
    """
    Delete a department.
    """
    department = crud.department.get_department(db, department_id=dept_id)
    if not department:
        raise HTTPException(status_code=404, detail="Department not found.")
        
    if current_user.email != "admin@ems.com" and current_user.organization_id != department.organization_id:
        raise HTTPException(status_code=403, detail="Not enough privileges.")
        
    department = crud.department.delete_department(db, db_department=department)
    return department
