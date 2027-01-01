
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
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class UserRating(Base, TimestampMixin):
    """
    Stores a user's current competitive programming rating.

    Each user has exactly one current rating record.
    Historical rating changes are stored separately
    in the rating_history table.
    """

    __tablename__ = "user_ratings"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            name="uq_user_ratings_user",
        ),
        CheckConstraint(
            "rating >= 0",
            name="nonnegative_rating",
        ),
        CheckConstraint(
            "highest_rating >= 0",
            name="nonnegative_highest_rating",
        ),
        CheckConstraint(
            "lowest_rating >= 0",
            name="nonnegative_lowest_rating",
        ),
        CheckConstraint(
            "highest_rating >= rating",
            name="highest_rating_gte_current",
        ),
        CheckConstraint(
            "lowest_rating <= rating",
            name="lowest_rating_lte_current",
        ),
        CheckConstraint(
            "rated_contests_count >= 0",
            name="nonnegative_rated_contests",
        ),
        Index(
            "ix_user_ratings_rating",
            "rating",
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

    rating: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
        default=Decimal("1200.00"),
        server_default=text("1200.00"),
    )

    highest_rating: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
        default=Decimal("1200.00"),
        server_default=text("1200.00"),
    )

    lowest_rating: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
        default=Decimal("1200.00"),
        server_default=text("1200.00"),
    )

    rated_contests_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0"),
    )

    last_rated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
