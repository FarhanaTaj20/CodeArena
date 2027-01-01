
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    Request,
    status,
)

from app.api.v1.endpoints.auth import get_current_user
from app.core.dependencies import DatabaseSession
from app.models.contest import ContestStatus, ContestType
from app.models.contest_registration import (
    ContestRegistrationStatus,
)
from app.models.user import User
from app.schemas.contest import (
    ContestCreate,
    ContestListItem,
    ContestResponse,
    ContestUpdate,
)
from app.schemas.contest_registration import (
    ContestRegistrationResponse,
    ContestRegistrationListItem,
)
from app.security.rbac import is_admin, is_student
from app.security.csrf import validate_csrf_token
from app.services.contest_service import (
    cancel_contest_registration,
    create_contest,
    get_public_contest_by_slug,
    list_contest_registrations,
    list_contests,
    register_for_contest,
    update_contest,
)


router = APIRouter(
    prefix="/contests",
    tags=["Contests"],
)

admin_router = APIRouter(
    prefix="/admin/contests",
    tags=["Admin - Contests"],
)


def require_admin(user: User) -> None:
    if not is_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )


def require_student(user: User) -> None:
    if not is_student(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Student access required.",
        )


@router.get("")
def get_public_contests(
    db: DatabaseSession,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None, max_length=200),
    contest_status: ContestStatus | None = Query(default=None),
    contest_type: ContestType | None = Query(default=None),
):
    result = list_contests(
        db=db,
        page=page,
        page_size=page_size,
        search=search,
        contest_status=contest_status,
        contest_type=contest_type,
        public_only=True,
    )

    result["items"] = [
        ContestListItem.model_validate(item)
        for item in result["items"]
    ]
    return result


@router.get("/{slug}", response_model=ContestResponse)
def get_public_contest(
    slug: str,
    db: DatabaseSession,
):
    return get_public_contest_by_slug(db, slug)


@router.post(
    "/{contest_id}/register",
    response_model=ContestRegistrationResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_student(
    contest_id: UUID,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_student(current_user)
    validate_csrf_token(request)

    return register_for_contest(
        db=db,
        contest_id=contest_id,
        user=current_user,
    )


@router.delete(
    "/{contest_id}/register",
    response_model=ContestRegistrationResponse,
)
def cancel_student_registration(
    contest_id: UUID,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_student(current_user)
    validate_csrf_token(request)

    return cancel_contest_registration(
        db=db,
        contest_id=contest_id,
        user=current_user,
    )


@admin_router.get("")
def get_admin_contests(
    db: DatabaseSession,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None, max_length=200),
    contest_status: ContestStatus | None = Query(default=None),
    contest_type: ContestType | None = Query(default=None),
    is_public_filter: bool | None = Query(default=None, alias="is_public"),
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)

    result = list_contests(
        db=db,
        page=page,
        page_size=page_size,
        search=search,
        contest_status=contest_status,
        contest_type=contest_type,
        is_public=is_public_filter,
    )

    result["items"] = [
        ContestListItem.model_validate(item)
        for item in result["items"]
    ]
    return result


@admin_router.post(
    "",
    response_model=ContestResponse,
    status_code=status.HTTP_201_CREATED,
)
def admin_create_contest(
    payload: ContestCreate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return create_contest(
        db=db,
        data=payload,
        actor=current_user,
    )


@admin_router.patch(
    "/{contest_id}",
    response_model=ContestResponse,
)
def admin_update_contest(
    contest_id: UUID,
    payload: ContestUpdate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return update_contest(
        db=db,
        contest_id=contest_id,
        data=payload,
    )


@admin_router.get(
    "/{contest_id}/registrations",
)
def admin_list_registrations(
    contest_id: UUID,
    db: DatabaseSession,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    registration_status: ContestRegistrationStatus | None = Query(
        default=None
    ),
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)

    result = list_contest_registrations(
        db=db,
        contest_id=contest_id,
        page=page,
        page_size=page_size,
        registration_status=registration_status,
    )

    result["items"] = [
        ContestRegistrationListItem.model_validate(item)
        for item in result["items"]
    ]
    return result
