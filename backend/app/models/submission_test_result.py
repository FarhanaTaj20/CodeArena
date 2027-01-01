
import enum
import uuid

from sqlalchemy import (
    CheckConstraint,
    Enum,
    ForeignKey,
    Index,
    Integer,
    UniqueConstraint,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class TestCaseVerdict(str, enum.Enum):
    ACCEPTED = "accepted"
    WRONG_ANSWER = "wrong_answer"
    TIME_LIMIT_EXCEEDED = "time_limit_exceeded"
    MEMORY_LIMIT_EXCEEDED = "memory_limit_exceeded"
    RUNTIME_ERROR = "runtime_error"
    INTERNAL_ERROR = "internal_error"


class SubmissionTestResult(Base, TimestampMixin):
    """
    Stores the evaluation result for one test case.

    Only stores the test case's ordinal position, not its input,
    expected output, or actual output.

    Test case details must remain accessible only to trusted
    judging services.
    """

    __tablename__ = "submission_test_results"

    __table_args__ = (
        UniqueConstraint(
            "submission_id",
            "test_case_number",
            name="uq_submission_test_results_submission_test_case",
        ),
        Index(
            "ix_submission_test_results_submission",
            "submission_id",
        ),
        CheckConstraint(
            "test_case_number >= 1",
            name="positive_test_case_number",
        ),
        CheckConstraint(
            "execution_time_ms >= 0",
            name="nonnegative_execution_time",
        ),
        CheckConstraint(
            "memory_used_kb >= 0",
            name="nonnegative_memory_used",
        ),
        CheckConstraint(
            "score >= 0",
            name="nonnegative_score",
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
    )

    test_case_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    verdict: Mapped[TestCaseVerdict] = mapped_column(
        Enum(
            TestCaseVerdict,
            name="test_case_verdict",
            native_enum=True,
            values_callable=lambda enum_cls: [
                item.value for item in enum_cls
            ],
        ),
        nullable=False,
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
