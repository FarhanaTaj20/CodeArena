
import uuid

from sqlalchemy import ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ProblemLanguage(Base):
    """
    Associates programming problems with supported languages.

    Prevents duplicate language assignments to a problem.
    """

    __tablename__ = "problem_languages"

    __table_args__ = (
        UniqueConstraint(
            "problem_id",
            "language_id",
            name="uq_problem_languages_problem_language",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    problem_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("problems.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    language_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("programming_languages.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
