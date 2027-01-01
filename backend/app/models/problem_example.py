
import uuid

from sqlalchemy import CheckConstraint, ForeignKey, Integer, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class ProblemExample(Base, TimestampMixin):
    """
    Stores public input/output examples displayed
    on the problem description page.
    """

    __tablename__ = "problem_examples"

    __table_args__ = (
        CheckConstraint(
            "example_number >= 1",
            name="example_number_positive",
        ),
        CheckConstraint(
            "length(input_data) <= 50000",
            name="input_size_limit",
        ),
        CheckConstraint(
            "length(expected_output) <= 50000",
            name="output_size_limit",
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

    example_number: Mapped[int] = mapped_column(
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

    explanation: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )
