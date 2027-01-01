
import secrets

from fastapi import HTTPException, Request, status

from app.core.config import settings


SAFE_HTTP_METHODS = frozenset({
    "GET",
    "HEAD",
    "OPTIONS",
    "TRACE",
})


def validate_csrf_token(request: Request) -> None:
    """
    Validate the double-submit CSRF token for state-changing requests.

    Safe HTTP methods do not require CSRF validation.
    """

    method = request.method.upper()

    if method in SAFE_HTTP_METHODS:
        return

    csrf_cookie = request.cookies.get(settings.CSRF_COOKIE_NAME)
    csrf_header = request.headers.get(settings.CSRF_HEADER_NAME)

    if not csrf_cookie or not csrf_header:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="CSRF token is missing.",
        )

    if not secrets.compare_digest(csrf_cookie, csrf_header):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="CSRF token validation failed.",
        )
