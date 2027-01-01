
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, field_validator

from app.models.contest_registration import ContestRegistrationStatus


class ContestRegistrationCreate(BaseModel):
    contest_id: UUID


class ContestRegistrationStatusUpdate(BaseModel):
    status: ContestRegistrationStatus

    @field_validator("status")
    @classmethod
    def validate_status(
        cls, value: ContestRegistrationStatus
    ) -> ContestRegistrationStatus:
        if value == ContestRegistrationStatus.REGISTERED:
            raise ValueError(
                "Registration status cannot be manually changed back to registered."
            )
        return value


class ContestRegistrationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    contest_id: UUID
    user_id: UUID
    status: ContestRegistrationStatus
    registered_at: datetime
    checked_in_at: datetime | None = None


class ContestRegistrationListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    status: ContestRegistrationStatus
    registered_at: datetime
    checked_in_at: datetime | None = None
