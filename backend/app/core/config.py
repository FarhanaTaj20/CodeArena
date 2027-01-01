
from functools import lru_cache
from typing import Annotated, Literal

from pydantic import (
    Field,
    SecretStr,
    field_validator,
    model_validator,
)
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # ==========================================
    # Application
    # ==========================================

    APP_NAME: str = "CodeArena"
    APP_ENV: str = "development"
    DEBUG: bool = False

    # ==========================================
    # Database
    # ==========================================

    DATABASE_URL: str

    # ==========================================
    # Redis
    # ==========================================

    REDIS_URL: str

    # ==========================================
    # JWT Authentication
    # ==========================================

    JWT_SECRET_KEY: SecretStr
    JWT_ALGORITHM: str = "HS256"

    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(
        default=15,
        gt=0,
    )

    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(
        default=7,
        gt=0,
    )

    # ==========================================
    # Google OAuth 2.0 / OpenID Connect
    # ==========================================

    GOOGLE_CLIENT_ID: str | None = None
    GOOGLE_CLIENT_SECRET: SecretStr | None = None

    GOOGLE_REDIRECT_URI: str = (
        "http://localhost:8000/api/v1/auth/google/callback"
    )

    OAUTH_STATE_EXPIRE_SECONDS: int = Field(
        default=600,
        gt=0,
    )

    # ==========================================
    # Authentication Cookies
    # ==========================================

    ACCESS_TOKEN_COOKIE_NAME: str = "codearena_access"
    REFRESH_TOKEN_COOKIE_NAME: str = "codearena_refresh"

    ACCESS_TOKEN_COOKIE_PATH: str = "/"
    REFRESH_TOKEN_COOKIE_PATH: str = "/api/v1/auth"

    COOKIE_SECURE: bool = False

    COOKIE_SAMESITE: Literal[
        "lax",
        "strict",
        "none",
    ] = "lax"

    COOKIE_DOMAIN: str | None = None

    # ==========================================
    # CSRF Protection
    # ==========================================

    CSRF_COOKIE_NAME: str = "codearena_csrf"
    CSRF_HEADER_NAME: str = "X-CSRF-Token"

    CSRF_TOKEN_EXPIRE_SECONDS: int = Field(
        default=900,
        gt=0,
    )

    # ==========================================
    # Frontend and CORS
    # ==========================================

    FRONTEND_URL: str = "http://localhost:5173"

    CORS_ORIGINS: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: ["http://localhost:5173"]
    )

    # ==========================================
    # Validation
    # ==========================================

    @field_validator("JWT_SECRET_KEY")
    @classmethod
    def validate_jwt_secret(cls, value: SecretStr) -> SecretStr:
        if len(value.get_secret_value()) < 32:
            raise ValueError(
                "JWT secret must contain at least 32 characters."
            )
        return value

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value):
        if isinstance(value, str):
            return [
                origin.strip()
                for origin in value.split(",")
                if origin.strip()
            ]
        return value

    @model_validator(mode="after")
    def validate_auth_configuration(self):
        # Google credentials must be configured together.
        has_google_client_id = bool(self.GOOGLE_CLIENT_ID)
        has_google_client_secret = (
            self.GOOGLE_CLIENT_SECRET is not None
            and bool(
                self.GOOGLE_CLIENT_SECRET.get_secret_value()
            )
        )

        if has_google_client_id != has_google_client_secret:
            raise ValueError(
                "Google OAuth requires both GOOGLE_CLIENT_ID "
                "and GOOGLE_CLIENT_SECRET."
            )

        # SameSite=None requires Secure cookies.
        if self.COOKIE_SAMESITE == "none" and not self.COOKIE_SECURE:
            raise ValueError(
                "COOKIE_SECURE must be true when "
                "COOKIE_SAMESITE is 'none'."
            )

        # Production authentication cookies must use HTTPS.
        if self.APP_ENV.lower() == "production" and not self.COOKIE_SECURE:
            raise ValueError(
                "COOKIE_SECURE must be true in production."
            )

        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
