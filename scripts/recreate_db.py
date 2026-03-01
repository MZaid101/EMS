from app.db.session import engine
from app.models.base import Base

import app.models.organization
import app.models.department
import app.models.user
import app.models.leave_type
import app.models.leave_request
import app.models.attendance
import app.models.token_blacklist

print("Dropping all tables...")
Base.metadata.drop_all(bind=engine)
print("Creating all tables...")
Base.metadata.create_all(bind=engine)
print("Done.")
