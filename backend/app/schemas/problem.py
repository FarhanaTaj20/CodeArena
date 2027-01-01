from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)

from app.models.problem import ProblemDifficulty, ProblemStatus


class ProblemCreate(BaseModel):
    slug: str = Field(min_length=3, max_length=120)
    title: str = Field(min_length=3, max_length=200)
    statement: str = Field(min_length=1)
    difficulty: ProblemDifficulty

    constraints_text: str | None = None
    input_format: str | None = None
    output_format: str | None = None

    time_limit_ms: int = Field(default=2000, ge=100, le=30000)
    memory_limit_mb: int = Field(default=256, ge=16, le=2048)

    status: ProblemStatus = ProblemStatus.DRAFT
    is_public: bool = False

    @field_validator("slug")
    @classmethod
    def normalize_slug(cls, value: str) -> str:
        value = value.strip().lower()
        if not value.replace("-", "").replace("_", "").isalnum():
            raise ValueError("Invalid problem slug.")
        return value

    @field_validator("title", "statement")
    @classmethod
    def normalize_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value


class ProblemUpdate(BaseModel):
    slug: str | None = Field(default=None, min_length=3, max_length=120)
    title: str | None = Field(default=None, min_length=3, max_length=200)
    statement: str | None = Field(default=None, min_length=1)
    difficulty: ProblemDifficulty | None = None

    constraints_text: str | None = None
    input_format: str | None = None
    output_format: str | None = None

    time_limit_ms: int | None = Field(default=None, ge=100, le=30000)
    memory_limit_mb: int | None = Field(default=None, ge=16, le=2048)

    status: ProblemStatus | None = None
    is_public: bool | None = None

    @field_validator("slug")
    @classmethod
    def normalize_slug(cls, value):
        if value is None:
            return value
        value = value.strip().lower()
        if not value.replace("-", "").replace("_", "").isalnum():
            raise ValueError("Invalid problem slug.")
        return value

    @field_validator("title", "statement")
    @classmethod
    def normalize_required_text(cls, value):
        if value is None:
            return value
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value

    @model_validator(mode="after")
    def require_changes(self):
        if not self.model_fields_set:
            raise ValueError("At least one field must be provided.")
        return self


class ProblemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    slug: str
    title: str
    statement: str
    difficulty: ProblemDifficulty
    constraints_text: str | None = None
    input_format: str | None = None
    output_format: str | None = None
    time_limit_ms: int
    memory_limit_mb: int
    status: ProblemStatus
    is_public: bool
    author_id: UUID | None = None
    version: int


class ProblemListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    slug: str
    title: str
    difficulty: ProblemDifficulty
    status: ProblemStatus
    is_public: bool


class ProblemFilter(BaseModel):
    difficulty: ProblemDifficulty | None = None
    status: ProblemStatus | None = None
    search: str | None = Field(default=None, max_length=200)


class ProblemListResponse(BaseModel):
    items: list[ProblemListItem]
    page: int
    page_size: int
    total: int
    total_pages: int
    has_next: bool
    has_previous: bool
