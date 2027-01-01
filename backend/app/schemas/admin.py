
from datetime import datetime
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    field_validator,
    model_validator,
)

from app.models.admin_audit_log import AdminAuditAction


class AdminAuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    actor_id: UUID | None = None
    action: AdminAuditAction
    resource_type: str
    resource_id: UUID | None = None
    description: str
    details: dict | None = None
    ip_address: str | None = None
    created_at: datetime


class AdminAuditLogListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    actor_id: UUID | None = None
    action: AdminAuditAction
    resource_type: str
    resource_id: UUID | None = None
    description: str
    created_at: datetime


class AdminAuditLogFilter(BaseModel):
    actor_id: UUID | None = None
    action: AdminAuditAction | None = None
    resource_type: str | None = Field(default=None, max_length=100)
    resource_id: UUID | None = None
    start_at: datetime | None = None
    end_at: datetime | None = None

    @field_validator("resource_type")
    @classmethod
    def normalize_resource_type(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        if not value:
            raise ValueError("Resource type cannot be empty.")
        return value

    @field_validator("start_at", "end_at")
    @classmethod
    def require_timezone_aware_datetime(
        cls, value: datetime | None
    ) -> datetime | None:
        if value is not None and value.utcoffset() is None:
            raise ValueError("Datetime must include timezone information.")
        return value

    @model_validator(mode="after")
    def validate_date_range(self):
        if (
            self.start_at is not None
            and self.end_at is not None
            and self.end_at < self.start_at
        ):
            raise ValueError("End date cannot precede start date.")
        return self


class AdminStudentCreate(BaseModel):
    username: str = Field(min_length=3, max_length=30)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Username cannot be empty.")
        return value

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()


class AdminStudentUpdate(BaseModel):
    username: str | None = Field(default=None, min_length=3, max_length=30)
    email: EmailStr | None = None

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        if not value:
            raise ValueError("Username cannot be empty.")
        return value

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr | None) -> str | None:
        if value is None:
            return None
        return str(value).strip().lower()


class AdminStudentStatusUpdate(BaseModel):
    is_active: bool


class AdminStudentVerificationUpdate(BaseModel):
    is_verified: bool


class AdminStudentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    username: str
    email: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    last_login_at: datetime | None = None


class AdminStudentListItem(AdminStudentResponse):
    display_name: str | None = None
    avatar_url: str | None = None


class AdminStudentListResponse(BaseModel):
    items: list[AdminStudentListItem]
    page: int
    page_size: int
    total: int
    total_pages: int
    has_next: bool
    has_previous: bool
