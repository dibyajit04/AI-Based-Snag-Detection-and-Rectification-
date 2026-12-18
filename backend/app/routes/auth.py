from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database.connection import get_db
from app.models.auth import (
    User,
    Role,
    AuthSession,
    PasswordResetRequest
)
from app.schemas.auth import (
    UserRegister,
    LoginRequest,
    ChangePasswordRequest,
    PasswordResetCreate,
    UpdateUsernameRequest,
    UserResponse,
)
from app.services.auth_service import (
    hash_password,
    verify_password,
    generate_session_token,
    hash_session_token,
)
from app.services.auth_dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

SESSION_DURATION_HOURS = 8


# ---------------- REGISTER ----------------

@router.post("/register", status_code=201)
def register_user(
    data: UserRegister,
    db: Session = Depends(get_db)
):
    username = data.username.strip().lower()

    existing_user = db.query(User).filter(
        User.username == username
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Username already exists"
        )

    user_role = db.query(Role).filter(
        Role.name == "User"
    ).first()

    if not user_role:
        raise HTTPException(
            status_code=500,
            detail="User role is not configured"
        )

    new_user = User(
        full_name=data.full_name.strip(),
        username=username,
        password_hash=hash_password(data.password),
        role_id=user_role.id,
        status="approved",
        must_change_password=False,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "Registration successful. You can now log in.",
        "user": {
            "id": new_user.id,
            "full_name": new_user.full_name,
            "username": new_user.username,
            "status": new_user.status,
        }
    }


# ---------------- LOGIN ----------------

@router.post("/login")
def login_user(
    data: LoginRequest,
    response: Response,
    db: Session = Depends(get_db)
):
    username = data.username.strip().lower()

    user = db.query(User).filter(
        User.username == username
    ).first()

    if not user or not verify_password(
        data.password, user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )

    if user.status != "approved":
        raise HTTPException(
            status_code=403,
            detail=f"Account status: {user.status}"
        )

    session_token = generate_session_token()

    new_session = AuthSession(
        user_id=user.id,
        token_hash=hash_session_token(session_token),
        expires_at=datetime.now(timezone.utc)
        + timedelta(hours=SESSION_DURATION_HOURS),
        is_revoked=False,
    )

    db.add(new_session)
    db.commit()

    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=SESSION_DURATION_HOURS * 60 * 60,
        path="/",
    )

    return {
        "message": "Login successful",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "username": user.username,
            "must_change_password": user.must_change_password,
        }
    }


# ---------------- UPDATE USERNAME ----------------

@router.put("/update-username")
def update_username(
    data: UpdateUsernameRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_username = data.username

    # Check whether the username is unchanged
    if current_user.username == new_username:
        return {
            "message": "This is already your current username.",
            "username": current_user.username
        }

    # Check whether another account uses this username
    existing_user = db.query(User).filter(
        User.username == new_username,
        User.id != current_user.id
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="This username is already taken. Please choose another."
        )

    try:
        current_user.username = new_username
        db.commit()
        db.refresh(current_user)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="This username is already taken. Please choose another."
        )

    return {
        "message": "Username updated successfully.",
        "username": current_user.username
    }


# ---------------- FORGOT PASSWORD REQUEST ----------------

@router.post("/forgot-password")
def create_password_reset_request(
    data: PasswordResetCreate,
    db: Session = Depends(get_db)
):
    username = data.username.strip().lower()

    user = db.query(User).filter(
        User.username == username
    ).first()

    if not user:
        return {
            "message": (
                "If the account exists, your password reset "
                "request has been submitted for Admin review."
            )
        }

    if user.status != "approved":
        return {
            "message": (
                "If the account exists, your password reset "
                "request has been submitted for Admin review."
            )
        }

    existing_request = db.query(PasswordResetRequest).filter(
        PasswordResetRequest.user_id == user.id,
        PasswordResetRequest.status == "pending"
    ).first()

    if existing_request:
        return {
            "message": "Your password reset request is already pending Admin approval."
        }

    new_request = PasswordResetRequest(
        user_id=user.id,
        reason=data.reason,
        status="pending"
    )

    db.add(new_request)
    db.commit()

    return {
        "message": "Password reset request submitted successfully. Please wait for Admin approval."
    }


# ---------------- LOGOUT ----------------

@router.post("/logout")
def logout_user(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    session_token = request.cookies.get("session_token")

    if session_token:
        token_hash = hash_session_token(session_token)

        auth_session = db.query(AuthSession).filter(
            AuthSession.token_hash == token_hash
        ).first()

        if auth_session:
            auth_session.is_revoked = True
            db.commit()

    response.delete_cookie(
        key="session_token",
        path="/",
    )

    return {"message": "Logged out successfully"}


# ---------------- CURRENT USER ----------------

@router.get("/me", response_model=UserResponse)
def get_my_account(
    current_user: User = Depends(get_current_user)
):
    return current_user


# ---------------- CHANGE PASSWORD ----------------

@router.post("/change-password")
def change_password(
    data: ChangePasswordRequest,
    request: Request,
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(
        data.current_password,
        current_user.password_hash
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect"
        )

    if data.current_password == data.new_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different"
        )

    current_user.password_hash = hash_password(data.new_password)
    current_user.must_change_password = False

    old_token = request.cookies.get("session_token")

    if old_token:
        old_token_hash = hash_session_token(old_token)

        old_session = db.query(AuthSession).filter(
            AuthSession.token_hash == old_token_hash,
            AuthSession.user_id == current_user.id
        ).first()

        if old_session:
            old_session.is_revoked = True

    new_token = generate_session_token()

    new_session = AuthSession(
        user_id=current_user.id,
        token_hash=hash_session_token(new_token),
        expires_at=datetime.now(timezone.utc)
        + timedelta(hours=SESSION_DURATION_HOURS),
        is_revoked=False
    )

    db.add(new_session)
    db.commit()

    response.set_cookie(
        key="session_token",
        value=new_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=SESSION_DURATION_HOURS * 60 * 60,
        path="/"
    )

    return {
        "message": "Password changed successfully. You can now access the application."
    }


# ---------------- ADMIN NOTIFICATIONS ----------------

@router.get("/admin/notifications")
def get_admin_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify that the logged-in user is an administrator
    admin_role = db.query(Role).filter(
        Role.id == current_user.role_id
    ).first()

    if not admin_role or admin_role.name != "Admin":
        raise HTTPException(
            status_code=403,
            detail="Only administrators can access notifications."
        )

    # Fetch pending password reset requests
    requests = (
        db.query(PasswordResetRequest, User)
        .join(User, PasswordResetRequest.user_id == User.id)
        .filter(PasswordResetRequest.status == "pending")
        .order_by(PasswordResetRequest.created_at.desc())
        .all()
    )

    notifications = []

    for reset_request, user in requests:
        notifications.append({
            "id": reset_request.id,
            "type": "password_reset",
            "title": "Password Reset Request",
            "user_id": user.id,
            "full_name": user.full_name,
            "username": user.username,
            "reason": reset_request.reason,
            "status": reset_request.status,
            "created_at": reset_request.created_at
        })

    return {
        "pending_count": len(notifications),
        "notifications": notifications
    }
