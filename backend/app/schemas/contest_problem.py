
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class ContestProblemCreate(BaseModel):
    problem_id: UUID
    problem_order: int = Field(ge=1)
    points: int = Field(default=100, ge=0)
    penalty_minutes: int = Field(default=0, ge=0)


class ContestProblemUpdate(BaseModel):
    problem_order: int | None = Field(default=None, ge=1)
    points: int | None = Field(default=None, ge=0)
    penalty_minutes: int | None = Field(default=None, ge=0)

    @model_validator(mode="after")
    def require_at_least_one_change(self):
        if not self.model_fields_set:
            raise ValueError("At least one field must be provided.")
        return self


class ContestProblemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    contest_id: UUID
    problem_id: UUID
    problem_order: int
    points: int
    penalty_minutes: int


class ContestProblemListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    problem_id: UUID
    problem_order: int
    points: int
    penalty_minutes: int
