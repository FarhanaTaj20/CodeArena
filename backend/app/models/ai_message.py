
import uuid
from enum import Enum

from sqlalchemy import (
    CheckConstraint,
    Enum as SQLEnum,
    ForeignKey,
    Index,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class AIMessageRole(str, Enum):
    SYSTEM = "system"
    USER = "user"
    ASSISTANT = "assistant"
    TOOL = "tool"


class AIMessage(Base, TimestampMixin):
    __tablename__ = "ai_messages"

    __table_args__ = (
        CheckConstraint(
            "length(content) BETWEEN 1 AND 100000",
            name="valid_content_length",
        ),
        CheckConstraint(
            "sequence_number > 0",
            name="positive_sequence_number",
        ),
        CheckConstraint(
            "token_count IS NULL OR token_count >= 0",
            name="nonnegative_token_count",
        ),
        Index(
            "uq_ai_messages_conversation_sequence",
            "conversation_id",
            "sequence_number",
            unique=True,
        ),
        Index(
            "ix_ai_messages_conversation_created",
            "conversation_id",
            "created_at",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    conversation_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("ai_conversations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    sequence_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    role: Mapped[AIMessageRole] = mapped_column(
        SQLEnum(
            AIMessageRole,
            name="ai_message_role",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
    )

    content: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    provider: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True,
    )

    model_name: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    token_count: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    message_metadata: Mapped[dict | None] = mapped_column(
        JSON,
        nullable=True,
    )
