
from datetime import date
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class UserActivityResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    activity_date: date

    submissions_count: int = Field(ge=0)
    accepted_count: int = Field(ge=0)
    problems_solved: int = Field(ge=0)

    @model_validator(mode="after")
    def validate_activity_counts(self):
        if self.accepted_count > self.submissions_count:
            raise ValueError(
                "Accepted count cannot exceed total submissions."
            )
        return self


class UserActivityCalendarItem(BaseModel):
    activity_date: date
    submissions_count: int = Field(ge=0)
    accepted_count: int = Field(ge=0)
    problems_solved: int = Field(ge=0)

    @model_validator(mode="after")
    def validate_activity_counts(self):
        if self.accepted_count > self.submissions_count:
            raise ValueError(
                "Accepted count cannot exceed total submissions."
            )
        return self


class UserActivitySummary(BaseModel):
    user_id: UUID
    total_active_days: int = Field(ge=0)
    total_submissions: int = Field(ge=0)
    total_accepted: int = Field(ge=0)
    total_problems_solved: int = Field(ge=0)
    current_streak: int = Field(ge=0)
    longest_streak: int = Field(ge=0)

    @model_validator(mode="after")
    def validate_summary(self):
        if self.total_accepted > self.total_submissions:
            raise ValueError(
                "Accepted submissions cannot exceed total submissions."
            )

        if self.longest_streak < self.current_streak:
            raise ValueError(
                "Longest streak cannot be shorter than current streak."
            )

        return self


class ActivityDateRange(BaseModel):
    start_date: date
    end_date: date

    @model_validator(mode="after")
    def validate_date_range(self):
        if self.end_date < self.start_date:
            raise ValueError(
                "End date cannot precede start date."
            )

        return self


class PlatformAnalyticsSummary(BaseModel):
    total_users: int = Field(ge=0)
    total_students: int = Field(ge=0)
    total_admins: int = Field(ge=0)
    active_users: int = Field(ge=0)
    total_problems: int = Field(ge=0)
    published_problems: int = Field(ge=0)
    total_submissions: int = Field(ge=0)
    accepted_submissions: int = Field(ge=0)
    total_contests: int = Field(ge=0)

    @model_validator(mode="after")
    def validate_platform_counts(self):
        if self.total_students + self.total_admins != self.total_users:
            raise ValueError(
                "Student and admin counts must equal total users."
            )

        if self.active_users > self.total_users:
            raise ValueError(
                "Active users cannot exceed total users."
            )

        if self.published_problems > self.total_problems:
            raise ValueError(
                "Published problems cannot exceed total problems."
            )

        if self.accepted_submissions > self.total_submissions:
            raise ValueError(
                "Accepted submissions cannot exceed total submissions."
            )

        return self
