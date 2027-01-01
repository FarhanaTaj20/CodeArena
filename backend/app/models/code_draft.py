
import uuid

from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    Index,
    Text,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class CodeDraft(Base, TimestampMixin):
    """
    Stores users' unfinished code drafts.

    Each user has one active draft per problem and language.
    """

    __tablename__ = "code_drafts"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "problem_id",
            "language_id",
            name="uq_code_drafts_user_problem_language",
        ),
        CheckConstraint(
            "length(source_code) <= 1000000",
            name="source_code_size_limit",
        ),
        Index(
            "ix_code_drafts_user_updated",
            "user_id",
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
    )

    problem_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("problems.id", ondelete="CASCADE"),
        nullable=False,
    )

    language_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("programming_languages.id", ondelete="RESTRICT"),
        nullable=False,
    )

    source_code: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        default="",
    )
