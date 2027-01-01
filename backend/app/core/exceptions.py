
import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


logger = logging.getLogger("codearena.exceptions")


# ==========================================
# Base Application Exception
# ==========================================

class CodeArenaException(Exception):
    """Base exception for CodeArena application."""

    def __init__(
        self,
        message: str,
        status_code: int = 400,
        error_code: str = "APPLICATION_ERROR",
        details: Any = None,
    ):
        self.message = message
        self.status_code = status_code
        self.error_code = error_code
        self.details = details

        super().__init__(message)


# ==========================================
# Custom Application Exceptions
# ==========================================

class ResourceNotFoundException(CodeArenaException):
    def __init__(self, message: str = "Resource not found"):
        super().__init__(
            message=message,
            status_code=404,
            error_code="RESOURCE_NOT_FOUND",
        )


class ResourceConflictException(CodeArenaException):
    def __init__(self, message: str = "Resource conflict"):
        super().__init__(
            message=message,
            status_code=409,
            error_code="RESOURCE_CONFLICT",
        )


class AuthenticationException(CodeArenaException):
    def __init__(self, message: str = "Authentication required"):
        super().__init__(
            message=message,
            status_code=401,
            error_code="AUTHENTICATION_FAILED",
        )


class AuthorizationException(CodeArenaException):
    def __init__(self, message: str = "Permission denied"):
        super().__init__(
            message=message,
            status_code=403,
            error_code="ACCESS_DENIED",
        )


class ValidationException(CodeArenaException):
    def __init__(
        self,
        message: str = "Validation failed",
        details: Any = None,
    ):
        super().__init__(
            message=message,
            status_code=422,
            error_code="VALIDATION_ERROR",
            details=details,
        )


class RateLimitException(CodeArenaException):
    def __init__(self, message: str = "Too many requests"):
        super().__init__(
            message=message,
            status_code=429,
            error_code="RATE_LIMIT_EXCEEDED",
        )


# ==========================================
# Custom Exception Handler
# ==========================================

async def codearena_exception_handler(
    request: Request,
    exc: CodeArenaException,
) -> JSONResponse:

    response = {
        "success": False,
        "error": {
            "code": exc.error_code,
            "message": exc.message,
        },
    }

    if exc.details is not None:
        response["error"]["details"] = exc.details

    return JSONResponse(
        status_code=exc.status_code,
        content=response,
    )


# ==========================================
# Global Unexpected Exception Handler
# ==========================================

async def unhandled_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:

    logger.error(
        "Unhandled exception on %s %s",
        request.method,
        request.url.path,
        exc_info=(type(exc), exc, exc.__traceback__),
    )

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected error occurred.",
            },
        },
    )


# ==========================================
# Register Exception Handlers
# ==========================================

def register_exception_handlers(app: FastAPI) -> None:

    app.add_exception_handler(
        CodeArenaException,
        codearena_exception_handler,
    )

    app.add_exception_handler(
        Exception,
        unhandled_exception_handler,
    )
