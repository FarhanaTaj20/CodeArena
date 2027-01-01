
import re
from datetime import datetime, timezone
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)

from app.models.contest import ContestStatus, ContestType


class ContestCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    slug: str = Field(min_length=3, max_length=200)
    description: str | None = None

    contest_type: ContestType = ContestType.ADMIN_CREATED
    status: ContestStatus = ContestStatus.DRAFT

    start_at: datetime
    end_at: datetime

    registration_opens_at: datetime | None = None
    registration_closes_at: datetime | None = None

    max_participants: int | None = Field(default=None, gt=0)
    is_public: bool = True

    @field_validator("title", "slug")
    @classmethod
    def normalize_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value: str) -> str:
        value = value.lower()
        if not re.fullmatch(r"[a-z0-9]+(?:[-_][a-z0-9]+)*", value):
            raise ValueError("Invalid contest slug.")
        return value

    @field_validator("description")
    @classmethod
    def normalize_description(cls, value: str | None) -> str | None:
        if value is not None:
            value = value.strip()
            return value or None
        return value

    @field_validator(
        "start_at",
        "end_at",
        "registration_opens_at",
        "registration_closes_at",
    )
    @classmethod
    def require_timezone_aware_datetime(
        cls, value: datetime | None
    ) -> datetime | None:
        if value is not None and (
            value.tzinfo is None or value.utcoffset() is None
        ):
            raise ValueError("Datetime values must include a timezone.")
        return value

    @model_validator(mode="after")
    def validate_contest_schedule(self):
        if self.end_at <= self.start_at:
            raise ValueError("Contest end time must be after start time.")

        if (
            self.registration_opens_at is not None
            and self.registration_opens_at >= self.start_at
        ):
            raise ValueError("Registration must open before the contest starts.")

        if (
            self.registration_closes_at is not None
            and self.registration_closes_at > self.start_at
        ):
            raise ValueError("Registration must close no later than contest start.")

        if (
            self.registration_opens_at is not None
            and self.registration_closes_at is not None
            and self.registration_closes_at <= self.registration_opens_at
        ):
            raise ValueError("Registration closing time must be after opening time.")

        return self


class ContestUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    slug: str | None = Field(default=None, min_length=3, max_length=200)
    description: str | None = None

    contest_type: ContestType | None = None
    status: ContestStatus | None = None

    start_at: datetime | None = None
    end_at: datetime | None = None

    registration_opens_at: datetime | None = None
    registration_closes_at: datetime | None = None

    max_participants: int | None = Field(default=None, gt=0)
    is_public: bool | None = None

    @field_validator("title", "slug")
    @classmethod
    def normalize_optional_required_text(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value: str | None) -> str | None:
        if value is not None:
            value = value.lower()
            if not re.fullmatch(r"[a-z0-9]+(?:[-_][a-z0-9]+)*", value):
                raise ValueError("Invalid contest slug.")
        return value

    @field_validator("description")
    @classmethod
    def normalize_description(cls, value: str | None) -> str | None:
        if value is not None:
            value = value.strip()
            return value or None
        return value

    @field_validator(
        "start_at",
        "end_at",
        "registration_opens_at",
        "registration_closes_at",
    )
    @classmethod
    def require_timezone_aware_datetime(
        cls, value: datetime | None
    ) -> datetime | None:
        if value is not None and (
            value.tzinfo is None or value.utcoffset() is None
        ):
            raise ValueError("Datetime values must include a timezone.")
        return value

    @model_validator(mode="after")
    def validate_schedule_when_complete(self):
        if self.start_at is not None and self.end_at is not None:
            if self.end_at <= self.start_at:
                raise ValueError("Contest end time must be after start time.")

        if self.start_at is not None:
            if (
                self.registration_opens_at is not None
                and self.registration_opens_at >= self.start_at
            ):
                raise ValueError("Registration must open before contest start.")

            if (
                self.registration_closes_at is not None
                and self.registration_closes_at > self.start_at
            ):
                raise ValueError("Registration must close no later than contest start.")

        if (
            self.registration_opens_at is not None
            and self.registration_closes_at is not None
            and self.registration_closes_at <= self.registration_opens_at
        ):
            raise ValueError("Registration closing time must be after opening time.")

        return self


class ContestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    slug: str
    description: str | None = None
    contest_type: ContestType
    status: ContestStatus
    start_at: datetime
    end_at: datetime
    registration_opens_at: datetime | None = None
    registration_closes_at: datetime | None = None
    max_participants: int | None = None
    is_public: bool
    created_by: UUID | None = None
    created_at: datetime


class ContestListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    slug: str
    contest_type: ContestType
    status: ContestStatus
    start_at: datetime
    end_at: datetime
    is_public: bool


class ContestFilter(BaseModel):
    status: ContestStatus | None = None
    contest_type: ContestType | None = None
    is_public: bool | None = None
    search: str | None = Field(default=None, max_length=200)
