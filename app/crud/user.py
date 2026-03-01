from sqlalchemy.orm import Session
from uuid import UUID
from typing import Optional, List

from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate
from app.core.security import get_password_hash
import secrets
import string

def get_user(db: Session, user_id: UUID) -> Optional[User]:
    return db.query(User).filter(User.id == user_id).first()

def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.query(User).filter(User.email == email).first()

def get_users(db: Session, skip: int = 0, limit: int = 100, organization_id: Optional[UUID] = None, department_id: Optional[UUID] = None) -> List[User]:
    query = db.query(User)
    if organization_id:
        query = query.filter(User.organization_id == organization_id)
    if department_id:
        query = query.filter(User.department_id == department_id)
    return query.offset(skip).limit(limit).all()

def create_user(db: Session, user: UserCreate) -> User:
    raw_password = user.password
    if not raw_password:
        raw_password = "".join(secrets.choice(string.ascii_letters + string.digits) for _ in range(12))
        
    hashed_password = get_password_hash(raw_password)
    
    # Admins and managers do not require a password change on first login
    role = user.role or "employee"
    requires_password_change = False if role in ["admin", "manager"] else True

    db_user = User(
        name=user.name,
        email=user.email,
        password_hash=hashed_password,
        role=role,
        profile_image_url=user.profile_image_url,
        requires_password_change=requires_password_change,
        organization_id=user.organization_id,
        department_id=user.department_id
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user(db: Session, db_user: User, user: UserUpdate) -> User:
    update_data = user.model_dump(exclude_unset=True)
    if "password" in update_data:
        hashed_password = get_password_hash(update_data["password"])
        del update_data["password"]
        update_data["password_hash"] = hashed_password
        update_data["requires_password_change"] = False
        
    for field in update_data:
        setattr(db_user, field, update_data[field])
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def delete_user(db: Session, db_user: User) -> User:
    db.delete(db_user)
    db.commit()
    return db_user
