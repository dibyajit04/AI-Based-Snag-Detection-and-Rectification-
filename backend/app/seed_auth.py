from sqlalchemy.orm import Session

from app.database.connection import SessionLocal
from app.models.auth import Role, Permission, RolePermission


PERMISSIONS = [
    ("view_dashboard", "View dashboard"),
    ("view_equipment_status", "View equipment status"),
    ("view_devices", "View devices"),
    ("upload_files", "Upload files"),
    ("view_extracted_data", "View extracted data"),
    ("view_alerts", "View alerts"),
    ("view_reports", "View reports"),
    ("export_reports", "Export reports"),
    ("manage_users", "Manage users"),
    ("system_settings", "System settings"),
    ("assign_permissions", "Assign permissions"),
]


def seed_auth_data():
    db: Session = SessionLocal()

    try:
        admin_role = db.query(Role).filter(
            Role.name == "Admin"
        ).first()

        if not admin_role:
            admin_role = Role(
                name="Admin",
                description="System administrator"
            )
            db.add(admin_role)

        user_role = db.query(Role).filter(
            Role.name == "User"
        ).first()

        if not user_role:
            user_role = Role(
                name="User",
                description="Standard application user"
            )
            db.add(user_role)

        db.flush()

        for permission_name, description in PERMISSIONS:
            permission = db.query(Permission).filter(
                Permission.name == permission_name
            ).first()

            if not permission:
                permission = Permission(
                    name=permission_name,
                    description=description
                )
                db.add(permission)
                db.flush()

            assignment = db.query(RolePermission).filter(
                RolePermission.role_id == admin_role.id,
                RolePermission.permission_id == permission.id
            ).first()

            if not assignment:
                db.add(
                    RolePermission(
                        role_id=admin_role.id,
                        permission_id=permission.id
                    )
                )

        db.commit()
        print("Roles and permissions created successfully.")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    seed_auth_data()
