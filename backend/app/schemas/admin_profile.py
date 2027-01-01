from datetime import datetime
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    HttpUrl,
    field_validator,
    model_validator,
)


class AdminProfileUpdate(BaseModel):
    username: str | None = Field(
        default=None,
        min_length=3,
        max_length=30,
    )

    email: EmailStr | None = None

    display_name: str | None = Field(
        default=None,
        max_length=80,
    )

    bio: str | None = Field(
        default=None,
        max_length=2000,
    )

    github_url: HttpUrl | None = None
    linkedin_url: HttpUrl | None = None
    website_url: HttpUrl | None = None

    @field_validator(
        "username",
        "display_name",
        "bio",
        mode="before",
    )
    @classmethod
    def normalize_text(cls, value):
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return value

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value):
        if isinstance(value, str):
            return value.strip().lower()
        return value

    @model_validator(mode="after")
    def validate_update(self):
        if not self.model_fields_set:
            raise ValueError(
                "At least one profile field must be provided."
            )
        return self


class AdminPasswordChange(BaseModel):
    current_password: str = Field(
        min_length=1,
        max_length=128,
    )

    new_password: str = Field(
        min_length=8,
        max_length=128,
    )


class AdminProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: UUID

    username: str
    email: str

    display_name: str | None = None
    bio: str | None = None
    avatar_url: str | None = None

    github_url: str | None = None
    linkedin_url: str | None = None
    website_url: str | None = None

    is_active: bool
    is_verified: bool

    created_at: datetime
    updated_at: datetime
    last_login_at: datetime | None = None
