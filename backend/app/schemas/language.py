from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


class ProgrammingLanguageCreate(BaseModel):
    name: str = Field(min_length=2, max_length=50)
    slug: str = Field(min_length=2, max_length=50)
    version: str = Field(min_length=1, max_length=50)
    file_extension: str = Field(min_length=1, max_length=15)

    compiler_command: str | None = None
    execution_command: str | None = None

    is_enabled: bool = True
    execution_order: int = Field(default=0, ge=0)

    @field_validator(
        "name",
        "slug",
        "version",
        "file_extension",
    )
    @classmethod
    def normalize_required_text(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty.")

        return value

    @field_validator("slug")
    @classmethod
    def normalize_slug(cls, value: str) -> str:
        value = value.lower()

        if not value.replace("-", "").replace("_", "").isalnum():
            raise ValueError("Invalid language slug.")

        return value


class ProgrammingLanguageUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=50)
    slug: str | None = Field(default=None, min_length=2, max_length=50)
    version: str | None = Field(default=None, min_length=1, max_length=50)
    file_extension: str | None = Field(default=None, min_length=1, max_length=15)

    compiler_command: str | None = None
    execution_command: str | None = None

    is_enabled: bool | None = None
    execution_order: int | None = Field(default=None, ge=0)

    @field_validator(
        "name",
        "slug",
        "version",
        "file_extension",
    )
    @classmethod
    def normalize_optional_text(cls, value):
        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty.")

        return value

    @field_validator("slug")
    @classmethod
    def normalize_slug(cls, value):
        if value is None:
            return value

        value = value.lower()

        if not value.replace("-", "").replace("_", "").isalnum():
            raise ValueError("Invalid language slug.")

        return value

    @model_validator(mode="after")
    def validate_update(self):
        if not self.model_fields_set:
            raise ValueError("At least one field must be provided.")
        return self


class ProgrammingLanguageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    slug: str
    version: str
    file_extension: str
    is_enabled: bool
    execution_order: int


class AdminProgrammingLanguageResponse(ProgrammingLanguageResponse):
    compiler_command: str | None = None
    execution_command: str | None = None


class ProgrammingLanguageListResponse(BaseModel):
    items: list[ProgrammingLanguageResponse]
    page: int
    page_size: int
    total: int
    total_pages: int
    has_next: bool
    has_previous: bool


class AdminProgrammingLanguageListResponse(BaseModel):
    items: list[AdminProgrammingLanguageResponse]
    page: int
    page_size: int
    total: int
    total_pages: int
    has_next: bool
    has_previous: bool
