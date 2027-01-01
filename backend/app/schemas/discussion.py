
from datetime import datetime
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)

from app.models.discussion import DiscussionCategory, DiscussionStatus


class DiscussionCreate(BaseModel):
    title: str = Field(min_length=5, max_length=200)
    content: str = Field(min_length=1, max_length=50000)
    category: DiscussionCategory = DiscussionCategory.GENERAL

    @field_validator("title", "content")
    @classmethod
    def normalize_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value


class DiscussionUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=5, max_length=200)
    content: str | None = Field(default=None, min_length=1, max_length=50000)
    category: DiscussionCategory | None = None

    @field_validator("title", "content")
    @classmethod
    def normalize_optional_text(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value

    @model_validator(mode="after")
    def require_at_least_one_change(self):
        if not self.model_fields_set:
            raise ValueError("Provide at least one field to update.")
        return self


class DiscussionModerationUpdate(BaseModel):
    status: DiscussionStatus


class DiscussionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    author_id: UUID
    title: str
    content: str
    category: DiscussionCategory
    status: DiscussionStatus
    created_at: datetime
    updated_at: datetime | None = None


class DiscussionListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    author_id: UUID
    title: str
    category: DiscussionCategory
    status: DiscussionStatus
    created_at: datetime


class DiscussionFilter(BaseModel):
    category: DiscussionCategory | None = None
    status: DiscussionStatus | None = None
    author_id: UUID | None = None
    search: str | None = Field(default=None, max_length=200)
