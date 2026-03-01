import sys
sys.path.append("f:\\MyData\\Projects\\EMS")

from app.db.session import SessionLocal, engine
from app.models.base import Base
from app.main import init_db

# Create all tables (including users which we just dropped)
Base.metadata.create_all(bind=engine)

db = SessionLocal()
try:
    init_db(db)
finally:
    db.close()

print("Initialization done.")
