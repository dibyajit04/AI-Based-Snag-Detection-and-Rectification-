from datetime import datetime, timezone

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.auth import (
    User,
    AuthSession,
    Role,
    RolePermission,
    Permission
)
from app.services.auth_service import hash_session_token


# ---------------- CURRENT USER ----------------

def get_current_user(
    request: Request,
    db: Session = Depends(get_db)
):
    session_token = request.cookies.get("session_token")

    if not session_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )

    token_hash = hash_session_token(session_token)

    auth_session = db.query(AuthSession).filter(
        AuthSession.token_hash == token_hash,
        AuthSession.is_revoked.is_(False),
        AuthSession.expires_at > datetime.now(timezone.utc)
    ).first()

    if not auth_session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired or invalid"
        )

    user = db.query(User).filter(
        User.id == auth_session.user_id,
        User.status == "approved"
    ).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account is not active"
        )

    return user


# ---------------- PASSWORD CHANGE CHECK ----------------

def require_password_changed(current_user: User):
    if current_user.must_change_password:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You must change your temporary password before accessing this feature."
        )

    return current_user


# ---------------- ADMIN CHECK ----------------

def require_admin(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    require_password_changed(current_user)

    role = db.query(Role).filter(
        Role.id == current_user.role_id
    ).first()

    if not role or role.name != "Admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )

    return current_user


# ---------------- PERMISSION CHECK ----------------

def require_permission(permission_name: str):

    def permission_checker(
        current_user: User = Depends(get_current_user),
        db: Session = Depends(get_db)
    ):
        require_password_changed(current_user)

        role = db.query(Role).filter(
            Role.id == current_user.role_id
        ).first()

        if not role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User role not found"
            )

        # Admin automatically has all permissions
        if role.name == "Admin":
            return current_user

        permission = db.query(Permission).filter(
            Permission.name == permission_name
        ).first()

        if not permission:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Permission not configured"
            )

        role_permission = db.query(RolePermission).filter(
            RolePermission.role_id == current_user.role_id,
            RolePermission.permission_id == permission.id
        ).first()

        if not role_permission:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to perform this action"
            )

        return current_user

    return permission_checker
