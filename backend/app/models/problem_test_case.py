
import uuid

from sqlalchemy import (
    Boolean,
    CheckConstraint,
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


class ProblemTestCase(Base, TimestampMixin):
    """
    Stores private execution test cases.

    Hidden test-case data must only be accessed by
    trusted backend execution and evaluation services.
    """

    __tablename__ = "problem_test_cases"

    __table_args__ = (
        CheckConstraint(
            "test_number >= 1",
            name="test_number_positive",
        ),
        CheckConstraint(
            "length(input_data) <= 1000000",
            name="input_size_limit",
        ),
        CheckConstraint(
            "length(expected_output) <= 1000000",
            name="output_size_limit",
        ),
        CheckConstraint(
            "weight > 0",
            name="weight_positive",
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

    test_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    input_data: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    expected_output: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    is_sample: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default=text("false"),
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        server_default=text("true"),
    )

    weight: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
        server_default=text("1"),
    )

    group_name: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )
