
import uuid

from sqlalchemy import CheckConstraint, String, Text, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class Topic(Base, TimestampMixin):
    """
    Represents a reusable topic or category
    used to organize programming problems.
    """

    __tablename__ = "topics"

    __table_args__ = (
        CheckConstraint(
            "length(name) BETWEEN 2 AND 80",
            name="name_length",
        ),
        CheckConstraint(
            "length(slug) BETWEEN 2 AND 100",
            name="slug_length",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    name: Mapped[str] = mapped_column(
        String(80),
        unique=True,
        nullable=False,
    )

    slug: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    is_active: Mapped[bool] = mapped_column(
        nullable=False,
        default=True,
        server_default=text("true"),
    )
