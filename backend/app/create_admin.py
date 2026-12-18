import getpass

from sqlalchemy.orm import Session

from app.database.connection import SessionLocal
from app.models.auth import Role, User
from app.services.auth_service import hash_password


def create_initial_admin():
    db: Session = SessionLocal()

    try:
        # Check whether admin already exists
        existing_admin = db.query(User).filter(
            User.username == "admin"
        ).first()

        if existing_admin:
            print("Admin account already exists. No changes made.")
            return

        # Find Admin role
        admin_role = db.query(Role).filter(
            Role.name == "Admin"
        ).first()

        if not admin_role:
            print("Admin role not found. Seed roles first.")
            return

        # Get password securely
        while True:
            password = getpass.getpass("Enter Admin password: ")
            confirm_password = getpass.getpass("Confirm Admin password: ")

            if len(password) < 8 or len(password) > 128:
                print("Password must be between 8 and 128 characters.")
                continue

            if password != confirm_password:
                print("Passwords do not match. Try again.")
                continue

            break

        admin = User(
            full_name="System Administrator",
            username="admin",
            password_hash=hash_password(password),
            role_id=admin_role.id,
            status="approved",
            must_change_password=False
        )

        db.add(admin)
        db.commit()

        print("Initial Admin account created successfully.")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    create_initial_admin()
