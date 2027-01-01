
import enum
import uuid

from sqlalchemy import (
    CheckConstraint,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class SubmissionVerdict(str, enum.Enum):
    ACCEPTED = "accepted"
    WRONG_ANSWER = "wrong_answer"
    TIME_LIMIT_EXCEEDED = "time_limit_exceeded"
    MEMORY_LIMIT_EXCEEDED = "memory_limit_exceeded"
    RUNTIME_ERROR = "runtime_error"
    COMPILE_ERROR = "compile_error"
    INTERNAL_ERROR = "internal_error"


class SubmissionResult(Base, TimestampMixin):
    """
    Stores the final evaluation summary of a submission.
    Detailed per-test-case information is stored separately.
    """

    __tablename__ = "submission_results"

    __table_args__ = (
        CheckConstraint(
            "total_test_cases >= 0",
            name="total_test_cases_non_negative",
        ),
        CheckConstraint(
            "passed_test_cases >= 0",
            name="passed_test_cases_non_negative",
        ),
        CheckConstraint(
            "passed_test_cases <= total_test_cases",
            name="passed_not_above_total",
        ),
        CheckConstraint(
            "execution_time_ms >= 0",
            name="execution_time_non_negative",
        ),
        CheckConstraint(
            "memory_used_kb >= 0",
            name="memory_used_non_negative",
        ),
        CheckConstraint(
            "score >= 0",
            name="score_non_negative",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    submission_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("submissions.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )

    verdict: Mapped[SubmissionVerdict] = mapped_column(
        Enum(
            SubmissionVerdict,
            name="submission_verdict",
            native_enum=True,
            values_callable=lambda enum_cls: [
                item.value for item in enum_cls
            ],
        ),
        nullable=False,
    )

    total_test_cases: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0"),
    )

    passed_test_cases: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0"),
    )

    execution_time_ms: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0"),
    )

    memory_used_kb: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0"),
    )

    score: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0"),
    )

    compiler_output: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    error_message: Mapped[str | None] = mapped_column(
        String(1000),
        nullable=True,
    )
