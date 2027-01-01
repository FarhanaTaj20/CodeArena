
import secrets

from datetime import datetime, timedelta, timezone
from typing import Any
from uuid import UUID

import jwt
from jwt.exceptions import InvalidTokenError

from app.core.config import settings


# ==========================================
# JWT Configuration
# ==========================================

JWT_SECRET = settings.JWT_SECRET_KEY.get_secret_value()
JWT_ALGORITHM = settings.JWT_ALGORITHM


# ==========================================
# Access Token Creation
# ==========================================

def create_access_token(
    subject: str | UUID,
    additional_claims: dict[str, Any] | None = None,
) -> str:
    """
    Create a short-lived JWT access token.
    """

    if not str(subject).strip():
        raise ValueError("Token subject cannot be empty.")

    now = datetime.now(timezone.utc)

    payload = {
        "sub": str(subject),
        "type": "access",
        "jti": secrets.token_urlsafe(16),
        "iat": now,
        "exp": now + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        ),
    }

    if additional_claims:
        reserved_claims = {"sub", "type", "jti", "iat", "exp"}

        if reserved_claims.intersection(additional_claims):
            raise ValueError(
                "Additional claims cannot override reserved JWT claims."
            )

        payload.update(additional_claims)

    return jwt.encode(
        payload,
        JWT_SECRET,
        algorithm=JWT_ALGORITHM,
    )


# ==========================================
# Refresh Token Creation
# ==========================================

def create_refresh_token(
    subject: str | UUID,
) -> str:
    """
    Create a long-lived JWT refresh token.
    """

    if not str(subject).strip():
        raise ValueError("Token subject cannot be empty.")

    now = datetime.now(timezone.utc)

    payload = {
        "sub": str(subject),
        "type": "refresh",
        "jti": secrets.token_urlsafe(16),
        "iat": now,
        "exp": now + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        ),
    }

    return jwt.encode(
        payload,
        JWT_SECRET,
        algorithm=JWT_ALGORITHM,
    )


# ==========================================
# Token Decoding and Validation
# ==========================================

def decode_token(
    token: str,
) -> dict[str, Any] | None:
    """
    Decode and validate JWT signature, expiration,
    required claims and issued-at time.
    """

    if not isinstance(token, str) or not token:
        return None

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM],
            options={
                "require": ["exp", "iat", "sub", "type", "jti"],
                "verify_iat": True,
            },
        )

        subject = payload.get("sub")
        token_type = payload.get("type")
        token_id = payload.get("jti")

        if not isinstance(subject, str) or not subject.strip():
            return None

        if token_type not in {"access", "refresh"}:
            return None

        if not isinstance(token_id, str) or not token_id.strip():
            return None

        return payload

    except (InvalidTokenError, TypeError, ValueError):
        return None


# ==========================================
# Token Type Validation
# ==========================================

def verify_token_type(
    token: str,
    expected_type: str,
) -> dict[str, Any] | None:
    """
    Verify that a token has the expected token type.
    """

    if expected_type not in {"access", "refresh"}:
        return None

    payload = decode_token(token)

    if payload is None:
        return None

    if payload.get("type") != expected_type:
        return None

    return payload


# ==========================================
# Access Token Verification
# ==========================================

def verify_access_token(
    token: str,
) -> dict[str, Any] | None:
    return verify_token_type(
        token,
        "access",
    )


# ==========================================
# Refresh Token Verification
# ==========================================

def verify_refresh_token(
    token: str,
) -> dict[str, Any] | None:
    return verify_token_type(
        token,
        "refresh",
    )
