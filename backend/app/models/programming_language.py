
import uuid

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Integer,
    String,
    Text,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class ProgrammingLanguage(Base, TimestampMixin):
    """
    Stores supported programming languages and
    their trusted execution environment metadata.
    """

    __tablename__ = "programming_languages"

    __table_args__ = (
        CheckConstraint(
            "length(name) BETWEEN 2 AND 50",
            name="name_length",
        ),
        CheckConstraint(
            "length(slug) BETWEEN 2 AND 50",
            name="slug_length",
        ),
        CheckConstraint(
            "length(file_extension) BETWEEN 1 AND 15",
            name="extension_length",
        ),
        CheckConstraint(
            "execution_order >= 0",
            name="execution_order_non_negative",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    name: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
    )

    slug: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
    )

    version: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    file_extension: Mapped[str] = mapped_column(
        String(15),
        nullable=False,
    )

    compiler_command: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    execution_command: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    is_enabled: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        server_default=text("true"),
    )

    execution_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0"),
    )
