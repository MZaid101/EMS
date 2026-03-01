from sqlalchemy.orm import Session
from uuid import UUID
from typing import Optional, List

from app.models.organization import Organization
from app.schemas.organization import OrganizationCreate, OrganizationUpdate

def get_organization(db: Session, organization_id: UUID) -> Optional[Organization]:
    return db.query(Organization).filter(Organization.id == organization_id).first()

def get_organizations(db: Session, skip: int = 0, limit: int = 100) -> List[Organization]:
    return db.query(Organization).offset(skip).limit(limit).all()

def create_organization(db: Session, organization: OrganizationCreate) -> Organization:
    db_organization = Organization(
        name=organization.name,
        industry=organization.industry,
        settings=organization.settings
    )
    db.add(db_organization)
    db.commit()
    db.refresh(db_organization)
    return db_organization

def update_organization(db: Session, db_organization: Organization, organization: OrganizationUpdate) -> Organization:
    update_data = organization.model_dump(exclude_unset=True)
    for field in update_data:
        setattr(db_organization, field, update_data[field])
    db.add(db_organization)
    db.commit()
    db.refresh(db_organization)
    return db_organization

def delete_organization(db: Session, db_organization: Organization) -> Organization:
    db.delete(db_organization)
    db.commit()
    return db_organization
