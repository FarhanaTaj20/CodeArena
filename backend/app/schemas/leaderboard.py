
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field, model_validator


class GlobalLeaderboardItem(BaseModel):
    rank: int = Field(ge=1)
    user_id: UUID
    username: str
    display_name: str | None = None
    avatar_url: str | None = None

    rating: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    highest_rating: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    rated_contests_count: int = Field(ge=0)

    @model_validator(mode="after")
    def validate_rating_values(self):
        if self.highest_rating < self.rating:
            raise ValueError("Highest rating cannot be below current rating.")
        return self


class ContestLeaderboardItem(BaseModel):
    rank: int = Field(ge=1)
    user_id: UUID
    username: str
    display_name: str | None = None
    avatar_url: str | None = None

    score: Decimal = Field(ge=0, max_digits=12, decimal_places=2)
    problems_solved: int = Field(ge=0)
    penalty_minutes: int = Field(ge=0)
    last_accepted_at: datetime | None = None


class LeaderboardFilter(BaseModel):
    contest_id: UUID | None = None
    search: str | None = Field(default=None, max_length=100)


class GlobalLeaderboardResponse(BaseModel):
    items: list[GlobalLeaderboardItem]
    total: int = Field(ge=0)


class ContestLeaderboardResponse(BaseModel):
    contest_id: UUID
    items: list[ContestLeaderboardItem]
    total: int = Field(ge=0)
