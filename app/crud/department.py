from sqlalchemy.orm import Session
from uuid import UUID
from typing import Optional, List

from app.models.department import Department
from app.schemas.department import DepartmentCreate, DepartmentUpdate

def get_department(db: Session, department_id: UUID) -> Optional[Department]:
    return db.query(Department).filter(Department.id == department_id).first()

def get_departments_by_organization(db: Session, organization_id: UUID, skip: int = 0, limit: int = 100) -> List[Department]:
    return db.query(Department).filter(Department.organization_id == organization_id).offset(skip).limit(limit).all()

def create_department(db: Session, department: DepartmentCreate) -> Department:
    db_department = Department(
        name=department.name,
        organization_id=department.organization_id
    )
    db.add(db_department)
    db.commit()
    db.refresh(db_department)
    return db_department

def update_department(db: Session, db_department: Department, department: DepartmentUpdate) -> Department:
    update_data = department.model_dump(exclude_unset=True)
    for field in update_data:
        setattr(db_department, field, update_data[field])
    db.add(db_department)
    db.commit()
    db.refresh(db_department)
    return db_department

def delete_department(db: Session, db_department: Department) -> Department:
    db.delete(db_department)
    db.commit()
    return db_department
