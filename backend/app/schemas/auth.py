from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


# ---------------- USER REGISTRATION ----------------

class UserRegister(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    username: str = Field(min_length=3, max_length=100)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("full_name", "username")
    @classmethod
    def remove_extra_spaces(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty")
        return value


# ---------------- LOGIN ----------------

class LoginRequest(BaseModel):
    username: str = Field(min_length=3, max_length=100)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("username")
    @classmethod
    def clean_username(cls, value: str) -> str:
        return value.strip().lower()


# ---------------- UPDATE USERNAME ----------------

class UpdateUsernameRequest(BaseModel):
    username: str = Field(min_length=3, max_length=100)

    @field_validator("username")
    @classmethod
    def clean_username(cls, value: str) -> str:
        value = value.strip().lower()

        if not value:
            raise ValueError("Username cannot be empty")

        return value


# ---------------- CHANGE PASSWORD ----------------

class ChangePasswordRequest(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


# ---------------- PASSWORD RESET REQUEST ----------------

class PasswordResetCreate(BaseModel):
    username: str = Field(min_length=3, max_length=100)
    reason: str | None = Field(default=None, max_length=500)

    @field_validator("username")
    @classmethod
    def clean_username(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("reason")
    @classmethod
    def clean_reason(cls, value: str | None) -> str | None:
        if value is not None:
            value = value.strip()
            return value or None
        return value


# ---------------- USER RESPONSE ----------------

class UserResponse(BaseModel):
    id: int
    full_name: str
    username: str
    role_id: int
    status: str
    must_change_password: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ---------------- PASSWORD RESET RESPONSE ----------------

class PasswordResetResponse(BaseModel):
    id: int
    user_id: int
    reason: str | None
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
