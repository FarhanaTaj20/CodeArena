
import enum
import uuid

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Enum,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class ProblemDifficulty(str, enum.Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class ProblemStatus(str, enum.Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"


class Problem(Base, TimestampMixin):
    """
    Stores competitive programming problem definitions.

    Public examples and private test cases are stored separately.
    """

    __tablename__ = "problems"

    __table_args__ = (
        CheckConstraint(
            "length(slug) BETWEEN 3 AND 120",
            name="slug_length",
        ),
        CheckConstraint(
            "length(title) BETWEEN 3 AND 200",
            name="title_length",
        ),
        CheckConstraint(
            "time_limit_ms BETWEEN 100 AND 30000",
            name="time_limit_range",
        ),
        CheckConstraint(
            "memory_limit_mb BETWEEN 16 AND 2048",
            name="memory_limit_range",
        ),
        CheckConstraint(
            "version >= 1",
            name="version_positive",
        ),
        Index("ix_problems_status_difficulty", "status", "difficulty"),
        Index("ix_problems_created_at", "created_at"),
        Index("ix_problems_author_id", "author_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    slug: Mapped[str] = mapped_column(
        String(120),
        unique=True,
        nullable=False,
    )

    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    statement: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    difficulty: Mapped[ProblemDifficulty] = mapped_column(
        Enum(
            ProblemDifficulty,
            name="problem_difficulty",
            native_enum=True,
            values_callable=lambda enum_cls: [
                item.value for item in enum_cls
            ],
        ),
        nullable=False,
    )

    constraints_text: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    input_format: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    output_format: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    time_limit_ms: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=2000,
        server_default=text("2000"),
    )

    memory_limit_mb: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=256,
        server_default=text("256"),
    )

    status: Mapped[ProblemStatus] = mapped_column(
        Enum(
            ProblemStatus,
            name="problem_status",
            native_enum=True,
            values_callable=lambda enum_cls: [
                item.value for item in enum_cls
            ],
        ),
        nullable=False,
        default=ProblemStatus.DRAFT,
        server_default=text("'draft'"),
    )

    is_public: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default=text("false"),
    )

    author_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    version: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
        server_default=text("1"),
    )
