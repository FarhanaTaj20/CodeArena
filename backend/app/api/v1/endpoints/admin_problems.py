from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status

from app.api.v1.endpoints.auth import get_current_user
from app.core.dependencies import DatabaseSession
from app.models.problem import ProblemDifficulty, ProblemStatus
from app.models.user import User
from app.schemas.problem import (
    ProblemCreate,
    ProblemUpdate,
    ProblemResponse,
    ProblemListResponse,
)
from app.security.csrf import validate_csrf_token
from app.security.rbac import is_admin
from app.services.problem_service import (
    list_admin_problems,
    get_admin_problem,
    create_problem,
    update_problem,
    archive_problem,
)


router = APIRouter(
    prefix="/admin/problems",
    tags=["Admin - Problem Management"],
)


def require_admin(user: User) -> None:
    if not is_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )


@router.get("", response_model=ProblemListResponse)
def get_admin_problems(
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    difficulty: ProblemDifficulty | None = Query(None),
    problem_status: ProblemStatus | None = Query(None, alias="status"),
    search: str | None = Query(None, max_length=200),
):
    require_admin(current_user)

    return list_admin_problems(
        db=db,
        page=page,
        page_size=page_size,
        difficulty=difficulty,
        problem_status=problem_status,
        search=search,
    )


@router.post(
    "",
    response_model=ProblemResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_admin_problem(
    data: ProblemCreate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return create_problem(
        db=db,
        data=data,
        author_id=current_user.id,
    )


@router.get("/{problem_id}", response_model=ProblemResponse)
def get_admin_problem_details(
    problem_id: UUID,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    return get_admin_problem(db, problem_id)


@router.patch("/{problem_id}", response_model=ProblemResponse)
def update_admin_problem(
    problem_id: UUID,
    data: ProblemUpdate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return update_problem(
        db=db,
        problem_id=problem_id,
        data=data,
    )


@router.post("/{problem_id}/archive", response_model=ProblemResponse)
def archive_admin_problem(
    problem_id: UUID,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return archive_problem(db, problem_id)
