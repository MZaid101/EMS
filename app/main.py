from contextlib import asynccontextmanager
import os
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.api import api_router
from app.core.config import settings
from app.db.session import engine, SessionLocal
from app.models.base import Base
from app import crud
from app.schemas.user import UserCreate

def init_db(db) -> None:
    user = crud.user.get_user_by_email(db, email="admin@ems.com")
    if not user:
        print("Creating superuser admin@ems.com...")
        user_in = UserCreate(
            email="admin@ems.com",
            password="adminpassword",
            name="System Administrator",
            role="admin"
        )
        crud.user.create_user(db, user=user_in)
        print("Superuser created successfully.")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure tables are created
    Base.metadata.create_all(bind=engine)
    
    # Initialize the database with default data
    db = SessionLocal()
    try:
        init_db(db)
    finally:
        db.close()
    
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"], # Explicit origins required for allow_credentials=True
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

os.makedirs("uploads/profiles", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.get("/")
def root():
    return {"message": "Welcome to the Remote Employee Management System API."}
