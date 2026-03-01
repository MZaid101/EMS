from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app import crud
from app.schemas.user import UserCreate
from app.core.config import settings

def test_get_access_token(client: TestClient, db_session: Session) -> None:
    # 1. Create a user
    email = "test@example.com"
    password = "testpassword"
    user_in = UserCreate(email=email, password=password, name="Test User")
    
    # Check if exists (from previous tests)
    user = crud.user.get_user_by_email(db_session, email=email)
    if not user:
        user = crud.user.create_user(db_session, user=user_in)

    # 2. Try to login
    login_data = {
        "username": email,
        "password": password,
    }
    r = client.post(f"{settings.API_V1_STR}/auth/login", data=login_data)
    tokens = r.json()
    assert r.status_code == 200
    assert "access_token" in tokens
    assert tokens["access_token"]
