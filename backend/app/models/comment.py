
import enum
import uuid

from sqlalchemy import (
    CheckConstraint,
    Enum,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    Text,
    UniqueConstraint,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class CommentStatus(str, enum.Enum):
    VISIBLE = "visible"
    HIDDEN = "hidden"
    DELETED = "deleted"


class Comment(Base, TimestampMixin):
    """Stores comments and nested replies on discussions."""

    __tablename__ = "comments"

    __table_args__ = (
        UniqueConstraint(
            "id",
            "discussion_id",
            name="uq_comments_id_discussion",
        ),
        ForeignKeyConstraint(
            ["parent_comment_id", "discussion_id"],
            ["comments.id", "comments.discussion_id"],
            name="fk_comments_parent_same_discussion",
            ondelete="CASCADE",
        ),
        CheckConstraint(
            "length(content) BETWEEN 1 AND 10000",
            name="valid_content_length",
        ),
        CheckConstraint(
            "parent_comment_id IS NULL OR parent_comment_id != id",
            name="comment_cannot_parent_itself",
        ),
        Index(
            "ix_comments_discussion_created",
            "discussion_id",
            "created_at",
        ),
        Index(
            "ix_comments_author_created",
            "author_id",
            "created_at",
        ),
        Index(
            "ix_comments_parent_created",
            "parent_comment_id",
            "created_at",
        ),
        Index(
            "ix_comments_status_created",
            "status",
            "created_at",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    discussion_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("discussions.id", ondelete="CASCADE"),
        nullable=False,
    )

    author_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
    )

    parent_comment_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        nullable=True,
    )

    content: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    status: Mapped[CommentStatus] = mapped_column(
        Enum(
            CommentStatus,
            name="comment_status",
            native_enum=True,
            values_callable=lambda enum_cls: [
                item.value for item in enum_cls
            ],
        ),
        nullable=False,
        default=CommentStatus.VISIBLE,
        server_default=text("'visible'"),
    )
