from datetime import timedelta
from typing import Any
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.api import dependencies
from app.core import security
from app.core.config import settings
from app.models.token_blacklist import TokenBlacklist
from app.core import security
from app.core.config import settings

router = APIRouter()

@router.post("/login", response_model=schemas.Token)
def login_access_token(
    db: Session = Depends(dependencies.get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """
    OAuth2 compatible token login, get an access token for future requests
    """
    user = crud.user.get_user_by_email(db, email=form_data.username)
    if not user or not security.verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return {
        "access_token": security.create_access_token(
            user.id, expires_delta=access_token_expires
        ),
        "token_type": "bearer",
        "user": schemas.User.model_validate(user)
    }

class ChangePasswordRequest(BaseModel):
    new_password: str

@router.post("/change-password", response_model=schemas.User)
def change_password(
    *,
    db: Session = Depends(dependencies.get_db),
    password_data: ChangePasswordRequest,
    current_user: models.User = Depends(dependencies.get_current_user_allow_pending)
) -> Any:
    """
    Change password for the current user. Allows pending users to bypass the 403 block.
    """
    user_update = schemas.UserUpdate(password=password_data.new_password)
    user = crud.user.update_user(db, db_user=current_user, user=user_update)
    return user

@router.post("/logout")
def logout(
    *,
    db: Session = Depends(dependencies.get_db),
    token: str = Depends(dependencies.oauth2_scheme),
    current_user: models.User = Depends(dependencies.get_current_user_allow_pending)
) -> Any:
    """
    Logout the user by blacklisting their access token.
    """
    blacklisted_token = TokenBlacklist(token=token)
    db.add(blacklisted_token)
    db.commit()
    return {"message": "Successfully logged out"}
