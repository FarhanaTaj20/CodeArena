import enum
import uuid
from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class VoteType(str, enum.Enum):
    UPVOTE = "upvote"
    DOWNVOTE = "downvote"


class Vote(Base):
    """
    Stores user votes on discussions or comments.

    Each vote must target exactly one discussion or comment.
    PostgreSQL partial unique indexes prevent duplicate votes.
    """

    __tablename__ = "votes"

    __table_args__ = (
        CheckConstraint(
            """
            (discussion_id IS NOT NULL AND comment_id IS NULL)
            OR
            (discussion_id IS NULL AND comment_id IS NOT NULL)
            """,
            name="exactly_one_vote_target",
        ),
        Index(
            "uq_votes_user_discussion",
            "user_id",
            "discussion_id",
            unique=True,
            postgresql_where=text("discussion_id IS NOT NULL"),
        ),
        Index(
            "uq_votes_user_comment",
            "user_id",
            "comment_id",
            unique=True,
            postgresql_where=text("comment_id IS NOT NULL"),
        ),
        Index(
            "ix_votes_discussion",
            "discussion_id",
        ),
        Index(
            "ix_votes_comment",
            "comment_id",
        ),
        Index(
            "ix_votes_user_created",
            "user_id",
            "created_at",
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

    discussion_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("discussions.id", ondelete="CASCADE"),
        nullable=True,
    )

    comment_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("comments.id", ondelete="CASCADE"),
        nullable=True,
    )

    vote_type: Mapped[VoteType] = mapped_column(
        Enum(
            VoteType,
            name="vote_type",
            native_enum=True,
            values_callable=lambda enum_cls: [
                item.value for item in enum_cls
            ],
        ),
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
