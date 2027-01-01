
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ContestStandingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    contest_id: UUID
    user_id: UUID
    rank: int | None = None
    score: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    problems_solved: int = Field(ge=0)
    penalty_minutes: int = Field(ge=0)
    last_accepted_at: datetime | None = None


class ContestStandingListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: UUID
    rank: int | None = None
    score: Decimal
    problems_solved: int
    penalty_minutes: int
    last_accepted_at: datetime | None = None


class ContestStandingRecalculationRequest(BaseModel):
    contest_id: UUID


class ContestStandingAdminUpdate(BaseModel):
    """Administrative correction request; service must audit every change."""

    score: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=12,
        decimal_places=2,
    )
    rank: int | None = Field(default=None, ge=1)
    problems_solved: int | None = Field(default=None, ge=0)
    penalty_minutes: int | None = Field(default=None, ge=0)
