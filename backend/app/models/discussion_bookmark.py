
import uuid

from sqlalchemy import ForeignKey, Index, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class DiscussionBookmark(Base, TimestampMixin):
    """Stores discussions bookmarked by users."""

    __tablename__ = "discussion_bookmarks"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "discussion_id",
            name="uq_discussion_bookmarks_user_discussion",
        ),
        Index(
            "ix_discussion_bookmarks_user_created",
            "user_id",
            "created_at",
        ),
        Index(
            "ix_discussion_bookmarks_discussion",
            "discussion_id",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    discussion_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("discussions.id", ondelete="CASCADE"),
        nullable=False,
    )
