
import enum
import uuid
from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Integer,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class ProblemProgressStatus(str, enum.Enum):
    ATTEMPTED = "attempted"
    SOLVED = "solved"


class UserProblemProgress(Base, TimestampMixin):
    """
    Tracks an individual user's progress on a problem.

    A progress record is created when the user first submits
    a solution. Solving status is updated using authoritative
    submission results.
    """

    __tablename__ = "user_problem_progress"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "problem_id",
            name="uq_user_problem_progress_user_problem",
        ),
        CheckConstraint(
            "attempts_count >= 1",
            name="positive_attempts_count",
        ),
        CheckConstraint(
            """
            (status = 'attempted' AND solved_at IS NULL)
            OR
            (status = 'solved' AND solved_at IS NOT NULL)
            """,
            name="progress_status_consistency",
        ),
        Index(
            "ix_user_problem_progress_user_status",
            "user_id",
            "status",
        ),
        Index(
            "ix_user_problem_progress_problem_status",
            "problem_id",
            "status",
        ),
        Index(
            "ix_user_problem_progress_last_submission",
            "last_submission_at",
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

    problem_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("problems.id", ondelete="RESTRICT"),
        nullable=False,
    )

    status: Mapped[ProblemProgressStatus] = mapped_column(
        Enum(
            ProblemProgressStatus,
            name="problem_progress_status",
            native_enum=True,
            values_callable=lambda enum_cls: [
                item.value for item in enum_cls
            ],
        ),
        nullable=False,
        default=ProblemProgressStatus.ATTEMPTED,
        server_default=text("'attempted'"),
    )

    attempts_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
        server_default=text("1"),
    )

    first_attempt_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    last_submission_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    solved_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
