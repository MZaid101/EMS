from app.db.session import SessionLocal
from app.crud.user import create_user, get_user_by_email
from app.schemas.user import UserCreate

def setup():
    db = SessionLocal()
    try:
        admin_email = "admin@example.com"
        emp_email = "employee@example.com"
        
        if not get_user_by_email(db, admin_email):
            admin_in = UserCreate(name="Admin Boss", email=admin_email, password="password", role="admin")
            create_user(db, admin_in)
            print("Admin user created.")
        else:
            print("Admin user already exists.")
            
        if not get_user_by_email(db, emp_email):
            emp_in = UserCreate(name="Emp Worker", email=emp_email, password="password", role="employee")
            create_user(db, emp_in)
            print("Employee user created.")
        else:
            print("Employee user already exists.")
            
    finally:
        db.close()

if __name__ == "__main__":
    setup()
