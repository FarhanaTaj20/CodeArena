
import uuid
from datetime import datetime
from decimal import Decimal
from enum import Enum

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum as SQLEnum,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class AIUsageStatus(str, Enum):
    SUCCESS = "success"
    FAILED = "failed"
    RATE_LIMITED = "rate_limited"


class AIUsageRecord(Base):
    __tablename__ = "ai_usage_records"

    __table_args__ = (
        CheckConstraint(
            "input_tokens >= 0",
            name="nonnegative_input_tokens",
        ),
        CheckConstraint(
            "output_tokens >= 0",
            name="nonnegative_output_tokens",
        ),
        CheckConstraint(
            "total_tokens >= 0",
            name="nonnegative_total_tokens",
        ),
        CheckConstraint(
            "total_tokens = input_tokens + output_tokens",
            name="valid_total_tokens",
        ),
        CheckConstraint(
            "estimated_cost >= 0",
            name="nonnegative_estimated_cost",
        ),
        CheckConstraint(
            "duration_ms IS NULL OR duration_ms >= 0",
            name="nonnegative_duration",
        ),
        Index(
            "ix_ai_usage_records_user_created",
            "user_id",
            "created_at",
        ),
        Index(
            "ix_ai_usage_records_provider_created",
            "provider",
            "created_at",
        ),
        Index(
            "ix_ai_usage_records_status_created",
            "status",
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
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    conversation_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("ai_conversations.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    provider: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    model_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    status: Mapped[AIUsageStatus] = mapped_column(
        SQLEnum(
            AIUsageStatus,
            name="ai_usage_status",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
    )

    input_tokens: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    output_tokens: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    total_tokens: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    estimated_cost: Mapped[Decimal] = mapped_column(
        Numeric(12, 8),
        nullable=False,
        default=Decimal("0"),
        server_default="0",
    )

    duration_ms: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
