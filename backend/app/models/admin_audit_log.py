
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
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class AdminAuditAction(str, Enum):
    CREATE = "create"
    UPDATE = "update"
    DELETE = "delete"
    PUBLISH = "publish"
    ARCHIVE = "archive"
    SUSPEND = "suspend"
    RESTORE = "restore"
    MODERATE = "moderate"
    OTHER = "other"


class AdminAuditLog(Base):
    __tablename__ = "admin_audit_logs"

    __table_args__ = (
        CheckConstraint(
            "length(trim(resource_type)) BETWEEN 1 AND 100",
            name="valid_resource_type_length",
        ),
        CheckConstraint(
            "length(trim(description)) BETWEEN 1 AND 1000",
            name="valid_description_length",
        ),
        Index(
            "ix_admin_audit_logs_actor_created",
            "actor_id",
            "created_at",
        ),
        Index(
            "ix_admin_audit_logs_resource",
            "resource_type",
            "resource_id",
        ),
        Index(
            "ix_admin_audit_logs_action_created",
            "action",
            "created_at",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    actor_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    action: Mapped[AdminAuditAction] = mapped_column(
        SQLEnum(
            AdminAuditAction,
            name="admin_audit_action",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
    )

    resource_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    resource_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        nullable=True,
    )

    description: Mapped[str] = mapped_column(
        String(1000),
        nullable=False,
    )

    details: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
    )

    ip_address: Mapped[str | None] = mapped_column(
        String(45),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
