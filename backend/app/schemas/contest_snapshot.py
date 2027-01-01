
import re
from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ContestProblemSnapshotCreate(BaseModel):
    contest_problem_id: UUID
    problem_id: UUID
    snapshot_version: int = Field(default=1, ge=1)
    source_problem_version: int = Field(ge=1)
    snapshot_data: dict[str, Any]
    content_hash: str

    @field_validator("content_hash")
    @classmethod
    def validate_content_hash(cls, value: str) -> str:
        value = value.strip().lower()
        if not re.fullmatch(r"[0-9a-f]{64}", value):
            raise ValueError("Content hash must be a valid SHA-256 hexadecimal digest.")
        return value

    @field_validator("snapshot_data")
    @classmethod
    def validate_snapshot_data(cls, value: dict[str, Any]) -> dict[str, Any]:
        if not isinstance(value, dict) or not value:
            raise ValueError("Snapshot data must be a non-empty JSON object.")
        return value


class ContestProblemSnapshotResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    contest_problem_id: UUID
    problem_id: UUID
    snapshot_version: int
    source_problem_version: int
    content_hash: str
    captured_at: datetime
    created_at: datetime


class ContestProblemSnapshotPublicResponse(BaseModel):
    """Student-facing snapshot data. Never includes hidden test cases."""

    id: UUID
    contest_problem_id: UUID
    problem_id: UUID
    snapshot_version: int
    source_problem_version: int
    title: str
    statement: str
    difficulty: str
    constraints_text: str | None = None
    input_format: str | None = None
    output_format: str | None = None
    content_hash: str


class ContestProblemSnapshotAdminResponse(ContestProblemSnapshotResponse):
    """Administrative response containing the complete snapshot payload."""

    snapshot_data: dict[str, Any]
