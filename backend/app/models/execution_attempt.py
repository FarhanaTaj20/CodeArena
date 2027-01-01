
import uuid
from datetime import datetime
from enum import Enum

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum as SQLAlchemyEnum,
    ForeignKey,
    Index,
    String,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ExecutionAttemptStatus(str, Enum):
    QUEUED = "queued"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    TIMED_OUT = "timed_out"
    CANCELLED = "cancelled"


class ExecutionAttempt(Base):
    """Tracks individual execution attempts for a submission."""

    __tablename__ = "execution_attempts"

    __table_args__ = (
        UniqueConstraint(
            "submission_id",
            "attempt_number",
            name="uq_execution_attempts_submission_attempt",
        ),
        CheckConstraint("attempt_number >= 1", name="positive_attempt_number"),
        CheckConstraint("retry_count >= 0", name="nonnegative_retry_count"),
        CheckConstraint(
            "execution_time_ms IS NULL OR execution_time_ms >= 0",
            name="nonnegative_execution_time",
        ),
        CheckConstraint(
            "memory_used_kb IS NULL OR memory_used_kb >= 0",
            name="nonnegative_memory_usage",
        ),
        Index("ix_execution_attempts_status_created", "status", "created_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    submission_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("submissions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    attempt_number: Mapped[int] = mapped_column(nullable=False)

    status: Mapped[ExecutionAttemptStatus] = mapped_column(
        SQLAlchemyEnum(
            ExecutionAttemptStatus,
            name="execution_attempt_status",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=ExecutionAttemptStatus.QUEUED,
        server_default=ExecutionAttemptStatus.QUEUED.value,
    )

    worker_id: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True,
    )

    retry_count: Mapped[int] = mapped_column(
        nullable=False,
        default=0,
        server_default="0",
    )

    execution_time_ms: Mapped[int | None] = mapped_column(nullable=True)

    memory_used_kb: Mapped[int | None] = mapped_column(nullable=True)

    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    failure_reason: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
