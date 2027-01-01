
import hashlib
import secrets
from urllib.parse import urlencode

import httpx
import redis

from fastapi import HTTPException, status
from google.auth.transport.requests import Request as GoogleRequest
from google.oauth2 import id_token

from app.core.config import settings


OAUTH_STATE_PREFIX = "codearena:oauth:state:"

GOOGLE_AUTHORIZATION_ENDPOINT = (
    "https://accounts.google.com/o/oauth2/v2/auth"
)

GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token"


def _get_state_key(state: str) -> str:
    """Create a Redis key without storing the raw OAuth state."""
    state_hash = hashlib.sha256(state.encode("utf-8")).hexdigest()
    return f"{OAUTH_STATE_PREFIX}{state_hash}"


def _require_google_configuration() -> tuple[str, str]:
    client_id = settings.GOOGLE_CLIENT_ID
    client_secret = (
        settings.GOOGLE_CLIENT_SECRET.get_secret_value()
        if settings.GOOGLE_CLIENT_SECRET
        else None
    )

    if not client_id or not client_secret:
        raise RuntimeError("Google OAuth credentials are not configured.")

    return client_id, client_secret


def generate_oauth_state(redis_client: redis.Redis) -> str:
    """Generate and temporarily store a secure OAuth state."""
    while True:
        state = secrets.token_urlsafe(32)

        stored = redis_client.set(
            _get_state_key(state),
            "1",
            ex=settings.OAUTH_STATE_EXPIRE_SECONDS,
            nx=True,
        )

        if stored:
            return state


def consume_oauth_state(
    redis_client: redis.Redis,
    state: str | None,
) -> None:
    """Validate and consume an OAuth state exactly once."""
    if not state:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OAuth state is missing.",
        )

    stored = redis_client.getdel(_get_state_key(state))

    if stored is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OAuth state is invalid, expired, or already used.",
        )


def generate_google_oauth_request(
    redis_client: redis.Redis,
) -> tuple[str, str]:
    """
    Generate OAuth state and OIDC nonce.

    Both values are securely stored together in Redis.
    """
    while True:
        state = secrets.token_urlsafe(32)
        nonce = secrets.token_urlsafe(32)

        stored = redis_client.set(
            _get_state_key(state),
            nonce,
            ex=settings.OAUTH_STATE_EXPIRE_SECONDS,
            nx=True,
        )

        if stored:
            return state, nonce


def consume_google_oauth_state(
    redis_client: redis.Redis,
    state: str | None,
) -> str:
    """Atomically consume the state and return its associated nonce."""
    if not state:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OAuth state is missing.",
        )

    nonce = redis_client.getdel(_get_state_key(state))

    if nonce is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OAuth state is invalid, expired, or already used.",
        )

    if isinstance(nonce, bytes):
        nonce = nonce.decode("utf-8")

    return nonce


def build_google_authorization_url(
    state: str,
    nonce: str,
) -> str:
    """Build Google's OpenID Connect authorization URL."""
    client_id, _ = _require_google_configuration()

    parameters = {
        "client_id": client_id,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "nonce": nonce,
        "access_type": "online",
        "prompt": "select_account",
    }

    return (
        f"{GOOGLE_AUTHORIZATION_ENDPOINT}?"
        f"{urlencode(parameters)}"
    )


async def exchange_google_authorization_code(
    code: str,
) -> dict:
    """Exchange an authorization code for Google's token response."""
    if not code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google authorization code is missing.",
        )

    client_id, client_secret = _require_google_configuration()

    payload = {
        "code": code,
        "client_id": client_id,
        "client_secret": client_secret,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "grant_type": "authorization_code",
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                GOOGLE_TOKEN_ENDPOINT,
                data=payload,
                headers={"Accept": "application/json"},
            )

        response.raise_for_status()
        token_data = response.json()

    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google authorization code exchange failed.",
        ) from exc

    except (httpx.RequestError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to communicate with Google OAuth.",
        ) from exc

    if not isinstance(token_data, dict) or not token_data.get("id_token"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google did not return a valid ID token.",
        )

    return token_data


def verify_google_id_token(
    encoded_token: str,
    expected_nonce: str,
) -> dict:
    """
    Verify Google's ID token signature, audience, issuer,
    expiration and OIDC nonce.
    """
    client_id, _ = _require_google_configuration()

    if not encoded_token or not expected_nonce:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google identity verification failed.",
        )

    try:
        claims = id_token.verify_oauth2_token(
            encoded_token,
            GoogleRequest(),
            audience=client_id,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google ID token verification failed.",
        ) from exc

    if claims.get("iss") not in {
        "accounts.google.com",
        "https://accounts.google.com",
    }:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token issuer.",
        )

    actual_nonce = claims.get("nonce")

    if (
        not isinstance(actual_nonce, str)
        or not secrets.compare_digest(actual_nonce, expected_nonce)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google ID token nonce validation failed.",
        )

    if claims.get("email_verified") is not True:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google email address is not verified.",
        )

    if not claims.get("sub") or not claims.get("email"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Required Google identity claims are missing.",
        )

    return claims
