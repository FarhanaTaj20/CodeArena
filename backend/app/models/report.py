
import enum
import uuid

from sqlalchemy import (
    CheckConstraint,
    Enum,
    ForeignKey,
    Index,
    Text,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class ReportReason(str, enum.Enum):
    SPAM = "spam"
    HARASSMENT = "harassment"
    ABUSIVE_CONTENT = "abusive_content"
    MISINFORMATION = "misinformation"
    INAPPROPRIATE_CONTENT = "inappropriate_content"
    OTHER = "other"


class ReportStatus(str, enum.Enum):
    PENDING = "pending"
    REVIEWED = "reviewed"
    DISMISSED = "dismissed"
    ACTION_TAKEN = "action_taken"


class Report(Base, TimestampMixin):
    """Stores reports against discussions or comments."""

    __tablename__ = "reports"

    __table_args__ = (
        CheckConstraint(
            """
            (discussion_id IS NOT NULL AND comment_id IS NULL)
            OR
            (discussion_id IS NULL AND comment_id IS NOT NULL)
            """,
            name="exactly_one_report_target",
        ),
        CheckConstraint(
            "length(details) <= 2000",
            name="valid_details_length",
        ),
        Index(
            "ix_reports_status_created",
            "status",
            "created_at",
        ),
        Index(
            "ix_reports_reporter_created",
            "reporter_id",
            "created_at",
        ),
        Index(
            "ix_reports_reviewer",
            "reviewed_by",
        ),
        # One report per user per discussion.
        Index(
            "uq_reports_reporter_discussion",
            "reporter_id",
            "discussion_id",
            unique=True,
            postgresql_where=text("discussion_id IS NOT NULL"),
        ),
        # One report per user per comment.
        Index(
            "uq_reports_reporter_comment",
            "reporter_id",
            "comment_id",
            unique=True,
            postgresql_where=text("comment_id IS NOT NULL"),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    reporter_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
    )

    discussion_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("discussions.id", ondelete="CASCADE"),
        nullable=True,
    )

    comment_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("comments.id", ondelete="CASCADE"),
        nullable=True,
    )

    reason: Mapped[ReportReason] = mapped_column(
        Enum(
            ReportReason,
            name="report_reason",
            native_enum=True,
            values_callable=lambda enum_cls: [
                item.value for item in enum_cls
            ],
        ),
        nullable=False,
    )

    details: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    status: Mapped[ReportStatus] = mapped_column(
        Enum(
            ReportStatus,
            name="report_status",
            native_enum=True,
            values_callable=lambda enum_cls: [
                item.value for item in enum_cls
            ],
        ),
        nullable=False,
        default=ReportStatus.PENDING,
        server_default=text("'pending'"),
    )

    reviewed_by: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
