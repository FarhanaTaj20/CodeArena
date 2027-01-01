
import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin


class ContestStanding(Base, TimestampMixin):
    """Stores calculated participant standings for a contest."""

    __tablename__ = "contest_standings"

    __table_args__ = (
        UniqueConstraint(
            "contest_id",
            "user_id",
            name="uq_contest_standings_contest_user",
        ),
        CheckConstraint(
            "rank IS NULL OR rank >= 1",
            name="positive_rank",
        ),
        CheckConstraint(
            "score >= 0",
            name="nonnegative_score",
        ),
        CheckConstraint(
            "problems_solved >= 0",
            name="nonnegative_problems_solved",
        ),
        CheckConstraint(
            "penalty_minutes >= 0",
            name="nonnegative_penalty_minutes",
        ),
        Index(
            "ix_contest_standings_leaderboard",
            "contest_id",
            "rank",
        ),
        Index(
            "ix_contest_standings_score",
            "contest_id",
            "score",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    contest_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("contests.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    rank: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    score: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        default=Decimal("0"),
        server_default="0",
    )

    problems_solved: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    penalty_minutes: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    last_accepted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
