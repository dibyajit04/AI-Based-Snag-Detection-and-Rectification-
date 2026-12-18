from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.auth import (
    User,
    Role,
    Permission,
    RolePermission,
    AuthSession,
    PasswordResetRequest
)
from app.schemas.auth import UserResponse
from app.services.auth_dependencies import require_admin
from app.services.auth_service import hash_password


router = APIRouter(
    prefix="/admin",
    tags=["Admin Management"]
)


# ---------------- SCHEMAS ----------------

class RolePermissionUpdate(BaseModel):
    permissions: list[str] = Field(default_factory=list)


class PasswordResetApproval(BaseModel):
    temporary_password: str = Field(min_length=8, max_length=128)


# ---------------- VIEW ALL USERS ----------------

@router.get("/users", response_model=list[UserResponse])
def get_all_users(
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    return db.query(User).order_by(User.created_at.desc()).all()


# ---------------- VIEW PENDING USERS ----------------

@router.get("/users/pending", response_model=list[UserResponse])
def get_pending_users(
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    return db.query(User).filter(
        User.status == "pending"
    ).order_by(User.created_at.desc()).all()


# ---------------- APPROVE USER ----------------

@router.patch("/users/{user_id}/approve")
def approve_user(
    user_id: int,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.id == current_admin.id:
        raise HTTPException(
            status_code=400,
            detail="Cannot change your own account status"
        )

    if user.status != "pending":
        raise HTTPException(
            status_code=400,
            detail=f"Cannot approve a user with status: {user.status}"
        )

    user.status = "approved"
    db.commit()
    db.refresh(user)

    return {
        "message": "User approved successfully",
        "user": {
            "id": user.id,
            "username": user.username,
            "status": user.status
        }
    }


# ---------------- REJECT USER ----------------

@router.patch("/users/{user_id}/reject")
def reject_user(
    user_id: int,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.id == current_admin.id:
        raise HTTPException(
            status_code=400,
            detail="Cannot change your own account status"
        )

    if user.status != "pending":
        raise HTTPException(
            status_code=400,
            detail=f"Cannot reject a user with status: {user.status}"
        )

    user.status = "rejected"
    db.commit()
    db.refresh(user)

    return {
        "message": "User rejected successfully",
        "user": {
            "id": user.id,
            "username": user.username,
            "status": user.status
        }
    }


# ---------------- VIEW ALL AVAILABLE PERMISSIONS ----------------

@router.get("/permissions")
def get_all_permissions(
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    permissions = db.query(Permission).order_by(
        Permission.name
    ).all()

    return {
        "permissions": [
            {
                "id": permission.id,
                "name": permission.name
            }
            for permission in permissions
        ]
    }


# ---------------- VIEW USER ROLE PERMISSIONS ----------------

@router.get("/roles/user/permissions")
def get_user_role_permissions(
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    user_role = db.query(Role).filter(
        Role.name == "User"
    ).first()

    if not user_role:
        raise HTTPException(
            status_code=404,
            detail="User role not found"
        )

    assigned_permissions = (
        db.query(Permission)
        .join(
            RolePermission,
            RolePermission.permission_id == Permission.id
        )
        .filter(
            RolePermission.role_id == user_role.id
        )
        .order_by(Permission.name)
        .all()
    )

    return {
        "role": user_role.name,
        "permissions": [
            permission.name
            for permission in assigned_permissions
        ]
    }


# ---------------- UPDATE USER ROLE PERMISSIONS ----------------

@router.put("/roles/user/permissions")
def update_user_role_permissions(
    data: RolePermissionUpdate,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    user_role = db.query(Role).filter(
        Role.name == "User"
    ).first()

    if not user_role:
        raise HTTPException(
            status_code=404,
            detail="User role not found"
        )

    requested_permissions = [
        name.strip()
        for name in data.permissions
    ]

    if any(not name for name in requested_permissions):
        raise HTTPException(
            status_code=400,
            detail="Permission names cannot be empty"
        )

    if len(requested_permissions) != len(set(requested_permissions)):
        raise HTTPException(
            status_code=400,
            detail="Duplicate permissions are not allowed"
        )

    available_permissions = db.query(Permission).filter(
        Permission.name.in_(requested_permissions)
    ).all() if requested_permissions else []

    available_names = {
        permission.name for permission in available_permissions
    }

    invalid_permissions = [
        name for name in requested_permissions
        if name not in available_names
    ]

    if invalid_permissions:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Invalid permission names",
                "invalid_permissions": invalid_permissions
            }
        )

    try:
        db.query(RolePermission).filter(
            RolePermission.role_id == user_role.id
        ).delete(synchronize_session=False)

        for permission in available_permissions:
            db.add(
                RolePermission(
                    role_id=user_role.id,
                    permission_id=permission.id
                )
            )

        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update role permissions"
        )

    return {
        "message": "User role permissions updated successfully",
        "role": "User",
        "permissions": sorted(available_names)
    }


# ---------------- VIEW PENDING PASSWORD RESET REQUESTS ----------------


@router.get("/password-reset-requests/pending")
def get_pending_password_reset_requests(
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    reset_requests = db.query(PasswordResetRequest).filter(
        PasswordResetRequest.status == "pending"
    ).order_by(
        PasswordResetRequest.created_at.desc()
    ).all()

    results = []

    for reset_request in reset_requests:
        user = db.query(User).filter(
            User.id == reset_request.user_id
        ).first()

        if not user:
            continue

        results.append({
            "id": reset_request.id,
            "user_id": user.id,
            "username": user.username,
            "full_name": user.full_name,
            "reason": reset_request.reason,
            "status": reset_request.status,
            "created_at": reset_request.created_at
        })

    return results
   

# ---------------- APPROVE PASSWORD RESET ----------------

@router.patch("/password-reset-requests/{request_id}/approve")
def approve_password_reset_request(
    request_id: int,
    data: PasswordResetApproval,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    reset_request = db.query(PasswordResetRequest).filter(
        PasswordResetRequest.id == request_id
    ).first()

    if not reset_request:
        raise HTTPException(
            status_code=404,
            detail="Password reset request not found"
        )

    if reset_request.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="This password reset request has already been reviewed"
        )

    user = db.query(User).filter(
        User.id == reset_request.user_id
    ).first()

    if not user or user.status != "approved":
        raise HTTPException(
            status_code=400,
            detail="User account is not active"
        )

    # Set the new temporary password securely.
    user.password_hash = hash_password(data.temporary_password)
    user.must_change_password = True

    # Revoke all existing sessions for this user.
    db.query(AuthSession).filter(
        AuthSession.user_id == user.id,
        AuthSession.is_revoked.is_(False)
    ).update(
        {"is_revoked": True},
        synchronize_session=False
    )

    reset_request.status = "approved"
    reset_request.reviewed_at = datetime.now(timezone.utc)
    reset_request.reviewed_by = current_admin.id

    db.commit()

    return {
        "message": "Password reset approved successfully. Provide the temporary password to the user through the approved offline process.",
        "request_id": reset_request.id,
        "username": user.username,
        "must_change_password": True
    }


# ---------------- REJECT PASSWORD RESET ----------------

@router.patch("/password-reset-requests/{request_id}/reject")
def reject_password_reset_request(
    request_id: int,
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    reset_request = db.query(PasswordResetRequest).filter(
        PasswordResetRequest.id == request_id
    ).first()

    if not reset_request:
        raise HTTPException(
            status_code=404,
            detail="Password reset request not found"
        )

    if reset_request.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="This password reset request has already been reviewed"
        )

    reset_request.status = "rejected"
    reset_request.reviewed_at = datetime.now(timezone.utc)
    reset_request.reviewed_by = current_admin.id

    db.commit()

    return {
        "message": "Password reset request rejected successfully",
        "request_id": reset_request.id,
        "status": reset_request.status
    }
