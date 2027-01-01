
import uuid
from datetime import datetime
from enum import Enum

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum as SQLAlchemyEnum,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class SubmissionStatus(str, Enum):
    QUEUED = "queued"
    RUNNING = "running"
    ACCEPTED = "accepted"
    WRONG_ANSWER = "wrong_answer"
    TIME_LIMIT_EXCEEDED = "time_limit_exceeded"
    MEMORY_LIMIT_EXCEEDED = "memory_limit_exceeded"
    RUNTIME_ERROR = "runtime_error"
    COMPILE_ERROR = "compile_error"
    INTERNAL_ERROR = "internal_error"
    CANCELLED = "cancelled"


class Submission(Base, TimestampMixin):
    """Stores practice and contest source-code submissions."""

    __tablename__ = "submissions"

    __table_args__ = (
        CheckConstraint(
            "length(source_code) BETWEEN 1 AND 1000000",
            name="source_code_size_limit",
        ),
        ForeignKeyConstraint(
            ["contest_problem_snapshot_id", "problem_id"],
            [
                "contest_problem_snapshots.id",
                "contest_problem_snapshots.problem_id",
            ],
            name="fk_submissions_snapshot_problem",
            ondelete="RESTRICT",
        ),
        Index(
            "ix_submissions_user_created",
            "user_id",
            "created_at",
        ),
        Index(
            "ix_submissions_problem_status",
            "problem_id",
            "status",
        ),
        Index(
            "ix_submissions_status_created",
            "status",
            "created_at",
        ),
        Index(
            "ix_submissions_contest_snapshot_created",
            "contest_problem_snapshot_id",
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
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
    )

    problem_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("problems.id", ondelete="RESTRICT"),
        nullable=False,
    )

    language_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("programming_languages.id", ondelete="RESTRICT"),
        nullable=False,
    )

    contest_problem_snapshot_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        nullable=True,
    )

    source_code: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    language_version: Mapped[str | None] = mapped_column(
        nullable=True,
    )

    status: Mapped[SubmissionStatus] = mapped_column(
        SQLAlchemyEnum(
            SubmissionStatus,
            name="submission_status",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=SubmissionStatus.QUEUED,
        server_default=SubmissionStatus.QUEUED.value,
    )

    submitted_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
