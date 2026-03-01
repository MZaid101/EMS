import sys
import os

# Add the root directory to path so we can import app modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from app.db.session import SessionLocal, engine
from app import crud
from app.models.base import Base
from app.schemas.user import UserCreate

def init_admin() -> None:
    # Ensure tables are created
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        user = crud.user.get_user_by_email(db, email="admin@ems.com")
        if not user:
            print("Creating superuser admin@ems.com...")
            user_in = UserCreate(
                email="admin@ems.com",
                password="admin",
                name="System Administrator",
                role="admin"
            )
            crud.user.create_user(db, user=user_in)
            print("Superuser created successfully.")
            print("Email: admin@ems.com")
            print("Password: admin")
            print("\nPlease change the password immediately upon login.")
        else:
            print("Superuser admin@ems.com already exists.")
    finally:
        db.close()

if __name__ == "__main__":
    print("Initializing Database with Admin User")
    init_admin()
