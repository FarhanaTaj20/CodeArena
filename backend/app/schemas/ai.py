
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)

from app.models.ai_conversation import AIConversationStatus
from app.models.ai_message import AIMessageRole
from app.models.ai_usage_record import AIUsageStatus


# ==========================================
# AI CONVERSATION SCHEMAS
# ==========================================

class AIConversationCreate(BaseModel):
    title: str | None = Field(default=None, max_length=200)

    @field_validator("title")
    @classmethod
    def normalize_title(cls, value: str | None) -> str | None:
        if value is None:
            return value

        value = value.strip()
        return value or None


class AIConversationUpdate(BaseModel):
    title: str | None = Field(default=None, max_length=200)
    status: AIConversationStatus | None = None

    @field_validator("title")
    @classmethod
    def normalize_title(cls, value: str | None) -> str | None:
        if value is None:
            return value

        value = value.strip()
        return value or None


class AIConversationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    title: str | None = None
    status: AIConversationStatus
    last_message_at: datetime | None = None
    created_at: datetime
    updated_at: datetime | None = None


class AIConversationListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str | None = None
    status: AIConversationStatus
    last_message_at: datetime | None = None
    updated_at: datetime | None = None


# ==========================================
# AI MESSAGE SCHEMAS
# ==========================================

class AIMessageCreate(BaseModel):
    conversation_id: UUID
    content: str = Field(min_length=1, max_length=100000)

    @field_validator("content")
    @classmethod
    def normalize_content(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Message content cannot be empty.")

        return value


class AIMessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    conversation_id: UUID
    sequence_number: int = Field(gt=0)
    role: AIMessageRole
    content: str
    provider: str | None = None
    model_name: str | None = None
    token_count: int | None = Field(default=None, ge=0)
    message_metadata: dict | None = None
    created_at: datetime


class AIMessageListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    sequence_number: int
    role: AIMessageRole
    content: str
    token_count: int | None = None
    created_at: datetime


# ==========================================
# AI USAGE SCHEMAS
# ==========================================

class AIUsageRecordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    conversation_id: UUID | None = None

    provider: str
    model_name: str
    status: AIUsageStatus

    input_tokens: int = Field(ge=0)
    output_tokens: int = Field(ge=0)
    total_tokens: int = Field(ge=0)

    estimated_cost: Decimal = Field(
        ge=0,
        max_digits=12,
        decimal_places=8,
    )

    duration_ms: int | None = Field(default=None, ge=0)
    created_at: datetime

    @model_validator(mode="after")
    def validate_token_total(self):
        if self.total_tokens != self.input_tokens + self.output_tokens:
            raise ValueError(
                "Total tokens must equal input plus output tokens."
            )

        return self


class AIUsageSummary(BaseModel):
    total_requests: int = Field(ge=0)
    successful_requests: int = Field(ge=0)
    failed_requests: int = Field(ge=0)
    rate_limited_requests: int = Field(ge=0)

    total_input_tokens: int = Field(ge=0)
    total_output_tokens: int = Field(ge=0)
    total_tokens: int = Field(ge=0)

    estimated_total_cost: Decimal = Field(
        ge=0,
        max_digits=14,
        decimal_places=8,
    )

    @model_validator(mode="after")
    def validate_usage_totals(self):
        status_total = (
            self.successful_requests
            + self.failed_requests
            + self.rate_limited_requests
        )

        if status_total != self.total_requests:
            raise ValueError(
                "Request status counts must equal total requests."
            )

        if self.total_tokens != (
            self.total_input_tokens + self.total_output_tokens
        ):
            raise ValueError(
                "Total tokens must equal input plus output tokens."
            )

        return self
