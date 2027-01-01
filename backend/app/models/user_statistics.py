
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
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class UserStatistics(Base):
    """
    Stores aggregated competitive programming statistics.

    Statistics are updated by trusted backend services
    using authoritative submission and contest results.
    """

    __tablename__ = "user_statistics"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            name="uq_user_statistics_user",
        ),
        CheckConstraint(
            "total_submissions >= 0",
            name="nonnegative_total_submissions",
        ),
        CheckConstraint(
            "accepted_submissions >= 0",
            name="nonnegative_accepted_submissions",
        ),
        CheckConstraint(
            "wrong_submissions >= 0",
            name="nonnegative_wrong_submissions",
        ),
        CheckConstraint(
            "total_submissions >= accepted_submissions",
            name="accepted_lte_total",
        ),
        CheckConstraint(
            "total_submissions >= wrong_submissions",
            name="wrong_lte_total",
        ),
        CheckConstraint(
            "problems_solved >= 0",
            name="nonnegative_problems_solved",
        ),
        CheckConstraint(
            "contests_participated >= 0",
            name="nonnegative_contests_participated",
        ),
        CheckConstraint(
            "total_score >= 0",
            name="nonnegative_total_score",
        ),
        CheckConstraint(
            "acceptance_rate >= 0 AND acceptance_rate <= 100",
            name="valid_acceptance_rate",
        ),
        Index(
            "ix_user_statistics_problems_solved",
            "problems_solved",
        ),
        Index(
            "ix_user_statistics_total_score",
            "total_score",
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

    total_submissions: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    accepted_submissions: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    wrong_submissions: Mapped[int] = mapped_column(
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

    contests_participated: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    total_score: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    acceptance_rate: Mapped[Decimal] = mapped_column(
        Numeric(5, 2),
        nullable=False,
        default=Decimal("0"),
        server_default="0",
    )

    last_submission_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    last_calculated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
