
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.submission import SubmissionStatus
from app.models.submission_result import SubmissionVerdict


class SubmissionCreate(BaseModel):
    problem_id: UUID
    language_id: UUID
    contest_problem_id: UUID | None = None
    source_code: str = Field(min_length=1, max_length=1_000_000)

    @field_validator("source_code")
    @classmethod
    def validate_source_code(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Source code cannot be empty or whitespace.")
        return value


class SubmissionResultResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    verdict: SubmissionVerdict
    total_test_cases: int
    passed_test_cases: int
    execution_time_ms: int
    memory_used_kb: int
    score: int
    compiler_output: str | None = None
    error_message: str | None = None


class SubmissionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    problem_id: UUID
    language_id: UUID
    contest_problem_snapshot_id: UUID | None = None
    status: SubmissionStatus
    language_version: str | None = None
    submitted_at: datetime
    started_at: datetime | None = None
    completed_at: datetime | None = None


class SubmissionDetailResponse(SubmissionResponse):
    source_code: str
    result: SubmissionResultResponse | None = None


class SubmissionListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    problem_id: UUID
    language_id: UUID
    status: SubmissionStatus
    submitted_at: datetime
    completed_at: datetime | None = None
    result: SubmissionResultResponse | None = None


class SubmissionListResponse(BaseModel):
    items: list[SubmissionListItem]
    total: int
    page: int
    page_size: int
    total_pages: int


class SubmissionFilter(BaseModel):
    problem_id: UUID | None = None
    language_id: UUID | None = None
    status: SubmissionStatus | None = None


# ADMIN SUBMISSION SCHEMAS

class AdminSubmissionListItem(BaseModel):
    id: UUID
    user_id: UUID
    username: str
    email: str

    problem_id: UUID
    problem_title: str
    problem_slug: str

    language_id: UUID
    language_name: str
    language_slug: str
    language_version: str | None = None

    status: SubmissionStatus
    submitted_at: datetime
    started_at: datetime | None = None
    completed_at: datetime | None = None

    is_contest_submission: bool
    result: SubmissionResultResponse | None = None


class AdminSubmissionListResponse(BaseModel):
    items: list[AdminSubmissionListItem]
    total: int
    page: int
    page_size: int
    total_pages: int
    has_next: bool
    has_previous: bool


class AdminSubmissionEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    event_type: str
    previous_status: str | None = None
    new_status: str | None = None
    message: str | None = None
    event_data: dict | None = None
    created_at: datetime


class AdminSubmissionDetailResponse(AdminSubmissionListItem):
    source_code: str
    events: list[AdminSubmissionEventResponse] = Field(default_factory=list)
