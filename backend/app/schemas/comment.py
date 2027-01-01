
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.comment import CommentStatus


class CommentCreate(BaseModel):
    discussion_id: UUID
    parent_comment_id: UUID | None = None
    content: str = Field(min_length=1, max_length=10000)

    @field_validator("content")
    @classmethod
    def normalize_content(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Comment cannot be empty.")
        return value


class CommentUpdate(BaseModel):
    content: str = Field(min_length=1, max_length=10000)

    @field_validator("content")
    @classmethod
    def normalize_content(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Comment cannot be empty.")
        return value


class CommentModerationUpdate(BaseModel):
    status: CommentStatus

    @field_validator("status")
    @classmethod
    def prevent_manual_restore(
        cls, value: CommentStatus
    ) -> CommentStatus:
        if value == CommentStatus.DELETED:
            return value
        return value


class CommentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    discussion_id: UUID
    author_id: UUID
    parent_comment_id: UUID | None = None
    content: str
    status: CommentStatus
    created_at: datetime
    updated_at: datetime | None = None


class CommentListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    author_id: UUID
    parent_comment_id: UUID | None = None
    content: str
    status: CommentStatus
    created_at: datetime
