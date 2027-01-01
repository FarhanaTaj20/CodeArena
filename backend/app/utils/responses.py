
from typing import Any


def success_response(
    data: Any = None,
    message: str = "Request successful",
) -> dict:
    return {
        "success": True,
        "message": message,
        "data": data,
    }


def error_response(
    message: str = "Request failed",
    error_code: str = "APPLICATION_ERROR",
    details: Any = None,
) -> dict:
    error = {
        "code": error_code,
        "message": message,
    }

    if details is not None:
        error["details"] = details

    return {
        "success": False,
        "error": error,
    }


def paginated_response(
    data: list,
    page: int,
    page_size: int,
    total: int,
    message: str = "Data retrieved successfully",
) -> dict:
    if page < 1:
        raise ValueError("Page must be greater than or equal to 1.")

    if page_size < 1:
        raise ValueError("Page size must be greater than or equal to 1.")

    if total < 0:
        raise ValueError("Total must not be negative.")

    total_pages = (total + page_size - 1) // page_size

    return {
        "success": True,
        "message": message,
        "data": data,
        "pagination": {
            "page": page,
            "page_size": page_size,
            "total": total,
            "total_pages": total_pages,
            "has_next": page < total_pages,
            "has_previous": page > 1,
        },
    }
