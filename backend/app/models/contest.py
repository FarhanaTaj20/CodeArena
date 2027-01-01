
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
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class ContestStatus(str, Enum):
    DRAFT = "draft"
    SCHEDULED = "scheduled"
    ONGOING = "ongoing"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class ContestType(str, Enum):
    ADMIN_CREATED = "admin_created"
    SCHEDULED = "scheduled"
    AUTO_GENERATED = "auto_generated"
    RECURRING = "recurring"


class Contest(Base, TimestampMixin):
    """Stores competitive programming contest information."""

    __tablename__ = "contests"

    __table_args__ = (
        UniqueConstraint(
            "slug",
            name="uq_contests_slug",
        ),
        CheckConstraint(
            "length(title) BETWEEN 3 AND 200",
            name="title_length",
        ),
        CheckConstraint(
            "length(slug) BETWEEN 3 AND 200",
            name="slug_length",
        ),
        CheckConstraint(
            "end_at > start_at",
            name="end_after_start",
        ),
        CheckConstraint(
            "registration_opens_at IS NULL OR registration_opens_at < start_at",
            name="registration_opens_before_start",
        ),
        CheckConstraint(
            "registration_closes_at IS NULL OR registration_closes_at <= start_at",
            name="registration_closes_before_start",
        ),
        CheckConstraint(
            "registration_opens_at IS NULL OR registration_closes_at IS NULL OR registration_closes_at > registration_opens_at",
            name="valid_registration_window",
        ),
        CheckConstraint(
            "max_participants IS NULL OR max_participants > 0",
            name="positive_max_participants",
        ),
        Index(
            "ix_contests_status_start",
            "status",
            "start_at",
        ),
        Index(
            "ix_contests_type_start",
            "contest_type",
            "start_at",
        ),
        Index(
            "ix_contests_public_status",
            "is_public",
            "status",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    slug: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    contest_type: Mapped[ContestType] = mapped_column(
        SQLAlchemyEnum(
            ContestType,
            name="contest_type",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=ContestType.ADMIN_CREATED,
        server_default=ContestType.ADMIN_CREATED.value,
    )

    status: Mapped[ContestStatus] = mapped_column(
        SQLAlchemyEnum(
            ContestStatus,
            name="contest_status",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=ContestStatus.DRAFT,
        server_default=ContestStatus.DRAFT.value,
    )

    start_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    end_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    registration_opens_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    registration_closes_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    max_participants: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    is_public: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        server_default="true",
    )

    created_by: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
