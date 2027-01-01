
import uuid
from datetime import datetime
from enum import Enum

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum as SQLAlchemyEnum,
    ForeignKey,
    Index,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ContestRegistrationStatus(str, Enum):
    REGISTERED = "registered"
    CANCELLED = "cancelled"
    DISQUALIFIED = "disqualified"


class ContestRegistration(Base):
    """Tracks user registrations for programming contests."""

    __tablename__ = "contest_registrations"

    __table_args__ = (
        UniqueConstraint(
            "contest_id",
            "user_id",
            name="uq_contest_registrations_contest_user",
        ),
        CheckConstraint(
            "checked_in_at IS NULL OR checked_in_at >= registered_at",
            name="valid_check_in_time",
        ),
        Index(
            "ix_contest_registrations_contest_status",
            "contest_id",
            "status",
        ),
        Index(
            "ix_contest_registrations_user_registered",
            "user_id",
            "registered_at",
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

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    status: Mapped[ContestRegistrationStatus] = mapped_column(
        SQLAlchemyEnum(
            ContestRegistrationStatus,
            name="contest_registration_status",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=ContestRegistrationStatus.REGISTERED,
        server_default=ContestRegistrationStatus.REGISTERED.value,
    )

    registered_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    checked_in_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
