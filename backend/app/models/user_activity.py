
import uuid
from datetime import date

from sqlalchemy import (
    CheckConstraint,
    Date,
    ForeignKey,
    Index,
    Integer,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class UserActivity(Base):
    """
    Stores aggregated daily activity for each user.

    One record represents one user's activity on one UTC date.
    Activity is updated by trusted backend services.
    """

    __tablename__ = "user_activity"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "activity_date",
            name="uq_user_activity_user_date",
        ),
        CheckConstraint(
            "submissions_count >= 0",
            name="nonnegative_submissions_count",
        ),
        CheckConstraint(
            "accepted_count >= 0",
            name="nonnegative_accepted_count",
        ),
        CheckConstraint(
            "problems_solved >= 0",
            name="nonnegative_problems_solved",
        ),
        CheckConstraint(
            "accepted_count <= submissions_count",
            name="accepted_lte_submissions",
        ),
        Index(
            "ix_user_activity_date",
            "activity_date",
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

    activity_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    submissions_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    accepted_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    problems_solved: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )
