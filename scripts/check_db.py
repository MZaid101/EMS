import sys
sys.path.append("f:\\MyData\\Projects\\EMS")
from app.core.security import verify_password
import sqlite3

db = sqlite3.connect("f:\\MyData\\Projects\\EMS\\ems_db.sqlite3")
cursor = db.cursor()
cursor.execute("SELECT password_hash FROM users WHERE email='admin@ems.com'")
result = cursor.fetchone()
db.close()

if result:
    hashed = result[0]
    print(f"Hashed: {hashed}")
    match = verify_password("password", hashed)
    print(f"Match for 'password': {match}")
else:
    print("User not found.")
