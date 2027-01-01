
import uuid
from datetime import datetime
from enum import Enum

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum as SQLAlchemyEnum,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ContestScheduleRunStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    SUCCEEDED = "succeeded"
    FAILED = "failed"
    SKIPPED = "skipped"


class ContestScheduleRun(Base):
    """Records individual executions of contest scheduling jobs."""

    __tablename__ = "contest_schedule_runs"

    __table_args__ = (
        UniqueConstraint(
            "schedule_config_id",
            "idempotency_key",
            name="uq_contest_schedule_runs_config_idempotency",
        ),
        CheckConstraint(
            "retry_count >= 0",
            name="nonnegative_retry_count",
        ),
        Index(
            "ix_contest_schedule_runs_status_created",
            "status",
            "created_at",
        ),
        Index(
            "ix_contest_schedule_runs_config_created",
            "schedule_config_id",
            "created_at",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    schedule_config_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("contest_schedule_configs.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    idempotency_key: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    status: Mapped[ContestScheduleRunStatus] = mapped_column(
        SQLAlchemyEnum(
            ContestScheduleRunStatus,
            name="contest_schedule_run_status",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=ContestScheduleRunStatus.PENDING,
        server_default=ContestScheduleRunStatus.PENDING.value,
    )

    retry_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    error_message: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
