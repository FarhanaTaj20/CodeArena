
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class UserStatisticsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID

    total_submissions: int = Field(ge=0)
    accepted_submissions: int = Field(ge=0)
    wrong_submissions: int = Field(ge=0)

    problems_solved: int = Field(ge=0)
    contests_participated: int = Field(ge=0)
    total_score: int = Field(ge=0)

    acceptance_rate: Decimal = Field(
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2,
    )

    last_submission_at: datetime | None = None
    last_calculated_at: datetime

    @model_validator(mode="after")
    def validate_statistics(self):
        if self.accepted_submissions > self.total_submissions:
            raise ValueError("Accepted submissions cannot exceed total submissions.")

        if self.wrong_submissions > self.total_submissions:
            raise ValueError("Wrong submissions cannot exceed total submissions.")

        expected_rate = (
            Decimal(self.accepted_submissions) * Decimal("100")
            / Decimal(self.total_submissions)
            if self.total_submissions > 0
            else Decimal("0")
        )

        expected_rate = expected_rate.quantize(Decimal("0.01"))

        if self.acceptance_rate != expected_rate:
            raise ValueError("Acceptance rate does not match submission totals.")

        return self


class UserStatisticsSummary(BaseModel):
    user_id: UUID
    total_submissions: int
    accepted_submissions: int
    problems_solved: int
    contests_participated: int
    acceptance_rate: Decimal
