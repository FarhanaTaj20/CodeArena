
import uuid

from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    Index,
    Integer,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ContestProblem(Base):
    """Associates problems with contests and stores contest-specific settings."""

    __tablename__ = "contest_problems"

    __table_args__ = (
        UniqueConstraint(
            "contest_id",
            "problem_id",
            name="uq_contest_problems_contest_problem",
        ),
        UniqueConstraint(
            "contest_id",
            "problem_order",
            name="uq_contest_problems_contest_order",
        ),
        UniqueConstraint(
            "id",
            "problem_id",
            name="uq_contest_problems_id_problem",
        ),
        CheckConstraint(
            "problem_order >= 1",
            name="positive_problem_order",
        ),
        CheckConstraint(
            "points >= 0",
            name="nonnegative_points",
        ),
        CheckConstraint(
            "penalty_minutes >= 0",
            name="nonnegative_penalty_minutes",
        ),
        Index(
            "ix_contest_problems_contest_order",
            "contest_id",
            "problem_order",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    contest_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("contests.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    problem_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("problems.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    problem_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    points: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=100,
        server_default="100",
    )

    penalty_minutes: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )
