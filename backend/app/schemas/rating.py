
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class RatingHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    contest_id: UUID
    old_rating: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    new_rating: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    rating_change: Decimal = Field(max_digits=10, decimal_places=2)
    contest_rank: int | None = Field(default=None, ge=1)
    rated_at: datetime

    @model_validator(mode="after")
    def validate_rating_consistency(self):
        if self.rating_change != self.new_rating - self.old_rating:
            raise ValueError("Rating change does not match old and new ratings.")
        return self


class RatingHistoryListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    contest_id: UUID
    old_rating: Decimal
    new_rating: Decimal
    rating_change: Decimal
    contest_rank: int | None = None
    rated_at: datetime


class RatingHistoryFilter(BaseModel):
    contest_id: UUID | None = None
    min_rating: Decimal | None = Field(default=None, ge=0)
    max_rating: Decimal | None = Field(default=None, ge=0)

    @model_validator(mode="after")
    def validate_rating_range(self):
        if (
            self.min_rating is not None
            and self.max_rating is not None
            and self.min_rating > self.max_rating
        ):
            raise ValueError("Minimum rating cannot exceed maximum rating.")
        return self
