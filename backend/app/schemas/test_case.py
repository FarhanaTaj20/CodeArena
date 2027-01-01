from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class TestCaseCreate(BaseModel):
    test_number: int = Field(ge=1)
    input_data: str = Field(max_length=1_000_000)
    expected_output: str = Field(max_length=1_000_000)
    is_sample: bool = False
    is_active: bool = True
    weight: int = Field(default=1, gt=0)
    group_name: str | None = Field(default=None, max_length=100)


class TestCaseUpdate(BaseModel):
    test_number: int | None = Field(default=None, ge=1)
    input_data: str | None = Field(default=None, max_length=1_000_000)
    expected_output: str | None = Field(default=None, max_length=1_000_000)
    is_sample: bool | None = None
    is_active: bool | None = None
    weight: int | None = Field(default=None, gt=0)
    group_name: str | None = Field(default=None, max_length=100)

    @model_validator(mode="after")
    def require_changes(self):
        if not self.model_fields_set:
            raise ValueError("At least one field must be provided.")

        for field in (
            "test_number",
            "input_data",
            "expected_output",
            "is_sample",
            "is_active",
            "weight",
        ):
            if field in self.model_fields_set and getattr(self, field) is None:
                raise ValueError(f"{field} cannot be null.")

        return self


class TestCaseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    problem_id: UUID
    test_number: int
    input_data: str
    expected_output: str
    is_sample: bool
    is_active: bool
    weight: int
    group_name: str | None = None


class TestCaseListResponse(BaseModel):
    items: list[TestCaseResponse]
    page: int
    page_size: int
    total: int
    total_pages: int
    has_next: bool
    has_previous: bool
