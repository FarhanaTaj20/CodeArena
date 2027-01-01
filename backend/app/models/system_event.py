
import uuid
from datetime import datetime
from enum import Enum

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum as SQLEnum,
    Index,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class SystemEventLevel(str, Enum):
    INFO = "info"
    WARNING = "warning"
    ERROR = "error"
    CRITICAL = "critical"


class SystemEvent(Base):
    __tablename__ = "system_events"

    __table_args__ = (
        CheckConstraint(
            "length(trim(event_type)) BETWEEN 1 AND 100",
            name="valid_event_type_length",
        ),
        CheckConstraint(
            "length(trim(message)) BETWEEN 1 AND 2000",
            name="valid_message_length",
        ),
        Index(
            "ix_system_events_level_created",
            "level",
            "created_at",
        ),
        Index(
            "ix_system_events_type_created",
            "event_type",
            "created_at",
        ),
        Index(
            "ix_system_events_source_created",
            "source",
            "created_at",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    level: Mapped[SystemEventLevel] = mapped_column(
        SQLEnum(
            SystemEventLevel,
            name="system_event_level",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
    )

    event_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    source: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    message: Mapped[str] = mapped_column(
        String(2000),
        nullable=False,
    )

    details: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
    )

    occurred_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
