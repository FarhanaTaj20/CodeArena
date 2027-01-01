
from datetime import datetime
from uuid import UUID
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.models.contest_schedule_config import ContestRecurrence


class ContestScheduleCreate(BaseModel):
    contest_id: UUID
    recurrence: ContestRecurrence = ContestRecurrence.ONCE
    interval_value: int = Field(default=1, ge=1)
    timezone: str = Field(default="UTC", min_length=1, max_length=100)

    day_of_week: int | None = Field(default=None, ge=0, le=6)
    day_of_month: int | None = Field(default=None, ge=1, le=31)

    hour: int = Field(default=0, ge=0, le=23)
    minute: int = Field(default=0, ge=0, le=59)
    is_enabled: bool = True

    @field_validator("timezone")
    @classmethod
    def validate_timezone(cls, value: str) -> str:
        value = value.strip()

        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError):
            raise ValueError("A valid IANA timezone is required.")

        return value

    @model_validator(mode="after")
    def validate_recurrence_configuration(self):
        if self.recurrence in {
            ContestRecurrence.ONCE,
            ContestRecurrence.DAILY,
        }:
            if self.day_of_week is not None or self.day_of_month is not None:
                raise ValueError("This recurrence does not accept day selectors.")

        elif self.recurrence == ContestRecurrence.WEEKLY:
            if self.day_of_week is None or self.day_of_month is not None:
                raise ValueError("Weekly recurrence requires only day_of_week.")

        elif self.recurrence == ContestRecurrence.MONTHLY:
            if self.day_of_month is None or self.day_of_week is not None:
                raise ValueError("Monthly recurrence requires only day_of_month.")

        if self.recurrence == ContestRecurrence.ONCE and self.interval_value != 1:
            raise ValueError("One-time recurrence requires interval_value=1.")

        return self


class ContestScheduleUpdate(BaseModel):
    recurrence: ContestRecurrence | None = None
    interval_value: int | None = Field(default=None, ge=1)
    timezone: str | None = Field(default=None, min_length=1, max_length=100)

    day_of_week: int | None = Field(default=None, ge=0, le=6)
    day_of_month: int | None = Field(default=None, ge=1, le=31)

    hour: int | None = Field(default=None, ge=0, le=23)
    minute: int | None = Field(default=None, ge=0, le=59)
    is_enabled: bool | None = None

    @field_validator("timezone")
    @classmethod
    def validate_timezone(cls, value: str | None) -> str | None:
        if value is None:
            return value

        value = value.strip()

        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError):
            raise ValueError("A valid IANA timezone is required.")

        return value


class ContestScheduleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    contest_id: UUID
    recurrence: ContestRecurrence
    interval_value: int
    timezone: str
    day_of_week: int | None = None
    day_of_month: int | None = None
    hour: int
    minute: int
    is_enabled: bool
    next_run_at: datetime | None = None
    last_run_at: datetime | None = None
