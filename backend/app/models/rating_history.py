
import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class RatingHistory(Base):
    """
    Stores immutable historical rating changes.

    Each record represents one user's rating update
    associated with a rated contest.
    """

    __tablename__ = "rating_history"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "contest_id",
            name="uq_rating_history_user_contest",
        ),
        CheckConstraint(
            "old_rating >= 0",
            name="nonnegative_old_rating",
        ),
        CheckConstraint(
            "new_rating >= 0",
            name="nonnegative_new_rating",
        ),
        CheckConstraint(
            "rating_change = new_rating - old_rating",
            name="rating_change_consistency",
        ),
        CheckConstraint(
            "contest_rank IS NULL OR contest_rank >= 1",
            name="valid_contest_rank",
        ),
        Index(
            "ix_rating_history_user_rated_at",
            "user_id",
            "rated_at",
        ),
        Index(
            "ix_rating_history_contest",
            "contest_id",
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

    contest_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("contests.id", ondelete="RESTRICT"),
        nullable=False,
    )

    old_rating: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )

    new_rating: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )

    rating_change: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )

    contest_rank: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    rated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )
