import uuid
from datetime import datetime
from enum import Enum

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Enum as SQLAlchemyEnum,
    ForeignKey,
    Index,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class ContestRecurrence(str, Enum):
    ONCE = "once"
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"


class ContestScheduleConfig(Base, TimestampMixin):
    """Stores persistent scheduling configurations for contests."""

    __tablename__ = "contest_schedule_configs"

    __table_args__ = (
        UniqueConstraint(
            "contest_id",
            name="uq_contest_schedule_configs_contest",
        ),
        CheckConstraint(
            "interval_value >= 1",
            name="positive_interval_value",
        ),
        CheckConstraint(
            "day_of_week IS NULL OR (day_of_week BETWEEN 0 AND 6)",
            name="valid_day_of_week",
        ),
        CheckConstraint(
            "day_of_month IS NULL OR (day_of_month BETWEEN 1 AND 31)",
            name="valid_day_of_month",
        ),
        CheckConstraint(
            "hour BETWEEN 0 AND 23",
            name="valid_schedule_hour",
        ),
        CheckConstraint(
            "minute BETWEEN 0 AND 59",
            name="valid_schedule_minute",
        ),
        CheckConstraint(
            """
            (
                recurrence = 'once'
                AND interval_value = 1
                AND day_of_week IS NULL
                AND day_of_month IS NULL
            )
            OR
            (
                recurrence = 'daily'
                AND day_of_week IS NULL
                AND day_of_month IS NULL
            )
            OR
            (
                recurrence = 'weekly'
                AND day_of_week IS NOT NULL
                AND day_of_month IS NULL
            )
            OR
            (
                recurrence = 'monthly'
                AND day_of_week IS NULL
                AND day_of_month IS NOT NULL
            )
            """,
            name="valid_recurrence_configuration",
        ),
        Index(
            "ix_contest_schedule_configs_enabled_next",
            "is_enabled",
            "next_run_at",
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
    )

    recurrence: Mapped[ContestRecurrence] = mapped_column(
        SQLAlchemyEnum(
            ContestRecurrence,
            name="contest_recurrence",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=ContestRecurrence.ONCE,
        server_default=ContestRecurrence.ONCE.value,
    )

    interval_value: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
        server_default="1",
    )

    timezone: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        default="UTC",
        server_default="UTC",
    )

    day_of_week: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    day_of_month: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    hour: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    minute: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    is_enabled: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        server_default="true",
    )

    next_run_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    last_run_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
