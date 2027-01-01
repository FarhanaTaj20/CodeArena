
import uuid
from datetime import datetime
from enum import Enum

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum as SQLEnum,
    ForeignKey,
    Index,
    String,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class AIConversationStatus(str, Enum):
    ACTIVE = "active"
    ARCHIVED = "archived"
    DELETED = "deleted"


class AIConversation(Base, TimestampMixin):
    __tablename__ = "ai_conversations"

    __table_args__ = (
        CheckConstraint(
            "title IS NULL OR length(trim(title)) BETWEEN 1 AND 200",
            name="valid_title_length",
        ),
        Index(
            "ix_ai_conversations_user_updated",
            "user_id",
            "updated_at",
        ),
        Index(
            "ix_ai_conversations_user_last_message",
            "user_id",
            "last_message_at",
        ),
        Index(
            "ix_ai_conversations_status_updated",
            "status",
            "updated_at",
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

    title: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True,
    )

    status: Mapped[AIConversationStatus] = mapped_column(
        SQLEnum(
            AIConversationStatus,
            name="ai_conversation_status",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=AIConversationStatus.ACTIVE,
        server_default=AIConversationStatus.ACTIVE.value,
    )

    last_message_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
