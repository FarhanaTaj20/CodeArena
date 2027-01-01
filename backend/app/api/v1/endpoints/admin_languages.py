from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status

from app.api.v1.endpoints.auth import get_current_user
from app.core.dependencies import DatabaseSession
from app.models.user import User
from app.schemas.language import (
    ProgrammingLanguageCreate,
    ProgrammingLanguageUpdate,
    AdminProgrammingLanguageResponse,
    AdminProgrammingLanguageListResponse,
)
from app.security.csrf import validate_csrf_token
from app.security.rbac import is_admin
from app.services.language_service import (
    list_admin_languages,
    create_language,
    update_language,
    disable_language,
)


router = APIRouter(prefix="/admin/languages", tags=["Admin - Programming Languages"])


def require_admin(user: User) -> None:
    if not is_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )


@router.get("", response_model=AdminProgrammingLanguageListResponse)
def get_admin_languages(
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: str | None = Query(None, max_length=100),
    is_enabled: bool | None = Query(None),
):
    require_admin(current_user)

    return list_admin_languages(
        db=db,
        page=page,
        page_size=page_size,
        search=search,
        is_enabled=is_enabled,
    )


@router.post(
    "",
    response_model=AdminProgrammingLanguageResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_admin_language(
    data: ProgrammingLanguageCreate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return create_language(db=db, data=data)


@router.patch(
    "/{language_id}",
    response_model=AdminProgrammingLanguageResponse,
)
def update_admin_language(
    language_id: UUID,
    data: ProgrammingLanguageUpdate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return update_language(
        db=db,
        language_id=language_id,
        data=data,
    )


@router.delete(
    "/{language_id}",
    response_model=AdminProgrammingLanguageResponse,
)
def disable_admin_language(
    language_id: UUID,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return disable_language(
        db=db,
        language_id=language_id,
    )
