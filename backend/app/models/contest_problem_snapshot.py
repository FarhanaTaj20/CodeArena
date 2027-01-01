
import uuid
from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    Integer,
    String,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ContestProblemSnapshot(Base):
    """
    Stores an immutable problem version used in a contest.

    Snapshot data is created by trusted backend services.
    Hidden test cases must never be exposed through public APIs.
    """

    __tablename__ = "contest_problem_snapshots"

    __table_args__ = (
        UniqueConstraint(
            "contest_problem_id",
            "snapshot_version",
            name="uq_contest_problem_snapshots_problem_version",
        ),
        UniqueConstraint(
            "id",
            "problem_id",
            name="uq_contest_problem_snapshots_id_problem",
        ),
        ForeignKeyConstraint(
            ["contest_problem_id", "problem_id"],
            [
                "contest_problems.id",
                "contest_problems.problem_id",
            ],
            name="fk_contest_problem_snapshots_contest_problem_identity",
            ondelete="RESTRICT",
        ),
        CheckConstraint(
            "snapshot_version >= 1",
            name="positive_snapshot_version",
        ),
        CheckConstraint(
            "source_problem_version >= 1",
            name="positive_source_problem_version",
        ),
        CheckConstraint(
            "length(content_hash) = 64 "
            "AND content_hash ~ '^[0-9a-fA-F]{64}$'",
            name="valid_content_hash",
        ),
        CheckConstraint(
            "jsonb_typeof(snapshot_data) = 'object'",
            name="snapshot_data_must_be_object",
        ),
        Index(
            "ix_contest_problem_snapshots_problem_created",
            "contest_problem_id",
            "created_at",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    contest_problem_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        nullable=False,
        index=True,
    )

    problem_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey(
            "problems.id",
            ondelete="RESTRICT",
        ),
        nullable=False,
        index=True,
    )

    snapshot_version: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
        server_default="1",
    )

    source_problem_version: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    snapshot_data: Mapped[dict] = mapped_column(
        JSONB,
        nullable=False,
    )

    content_hash: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
    )

    captured_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
