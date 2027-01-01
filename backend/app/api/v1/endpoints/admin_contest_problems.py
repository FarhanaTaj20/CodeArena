
from uuid import UUID

from fastapi import APIRouter, Depends, Request, status

from app.api.v1.endpoints.auth import get_current_user
from app.core.dependencies import DatabaseSession
from app.models.user import User
from app.schemas.contest_problem import (
    ContestProblemCreate,
    ContestProblemUpdate,
    ContestProblemResponse,
)
from app.security.csrf import validate_csrf_token
from app.security.rbac import is_admin
from app.services.contest_problem_service import (
    add_contest_problem,
    list_contest_problems,
    update_contest_problem,
)

from fastapi import HTTPException


router = APIRouter(
    prefix="/admin/contests/{contest_id}/problems",
    tags=["Admin - Contest Problems"],
)


def require_admin(user: User):
    if not is_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )


@router.get("", response_model=list[ContestProblemResponse])
def get_contest_problems(
    contest_id: UUID,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    return list_contest_problems(db, contest_id)


@router.post(
    "",
    response_model=ContestProblemResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_contest_problem(
    contest_id: UUID,
    payload: ContestProblemCreate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return add_contest_problem(
        db=db,
        contest_id=contest_id,
        problem_id=payload.problem_id,
        problem_order=payload.problem_order,
        points=payload.points,
        penalty_minutes=payload.penalty_minutes,
    )


@router.patch(
    "/{contest_problem_id}",
    response_model=ContestProblemResponse,
)
def edit_contest_problem(
    contest_id: UUID,
    contest_problem_id: UUID,
    payload: ContestProblemUpdate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return update_contest_problem(
        db=db,
        contest_id=contest_id,
        contest_problem_id=contest_problem_id,
        changes=payload.model_dump(exclude_unset=True),
    )
