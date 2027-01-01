
import enum
import uuid

from sqlalchemy import (
    CheckConstraint,
    Enum,
    ForeignKey,
    Index,
    String,
    Text,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class DiscussionStatus(str, enum.Enum):
    VISIBLE = "visible"
    HIDDEN = "hidden"
    LOCKED = "locked"
    DELETED = "deleted"


class DiscussionCategory(str, enum.Enum):
    GENERAL = "general"
    HELP = "help"
    SOLUTIONS = "solutions"
    ANNOUNCEMENTS = "announcements"
    FEEDBACK = "feedback"
    CAREER = "career"


class Discussion(Base, TimestampMixin):
    """
    Stores community discussions.

    Discussions belong to their authors and support
    moderation, categorization, and future search features.
    """

    __tablename__ = "discussions"

    __table_args__ = (
        CheckConstraint(
            "length(title) BETWEEN 5 AND 200",
            name="valid_title_length",
        ),
        CheckConstraint(
            "length(content) BETWEEN 1 AND 50000",
            name="valid_content_length",
        ),
        Index(
            "ix_discussions_author_created",
            "author_id",
            "created_at",
        ),
        Index(
            "ix_discussions_status_created",
            "status",
            "created_at",
        ),
        Index(
            "ix_discussions_category_created",
            "category",
            "created_at",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    author_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
    )

    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    content: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    category: Mapped[DiscussionCategory] = mapped_column(
        Enum(
            DiscussionCategory,
            name="discussion_category",
            native_enum=True,
            values_callable=lambda enum_cls: [
                item.value for item in enum_cls
            ],
        ),
        nullable=False,
        default=DiscussionCategory.GENERAL,
        server_default=text("'general'"),
    )

    status: Mapped[DiscussionStatus] = mapped_column(
        Enum(
            DiscussionStatus,
            name="discussion_status",
            native_enum=True,
            values_callable=lambda enum_cls: [
                item.value for item in enum_cls
            ],
        ),
        nullable=False,
        default=DiscussionStatus.VISIBLE,
        server_default=text("'visible'"),
    )
