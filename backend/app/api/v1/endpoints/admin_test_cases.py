from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request, status

from app.api.v1.endpoints.auth import get_current_user
from app.core.dependencies import DatabaseSession
from app.models.user import User
from app.schemas.test_case import (
    TestCaseCreate,
    TestCaseUpdate,
    TestCaseResponse,
    TestCaseListResponse,
)
from app.security.csrf import validate_csrf_token
from app.security.rbac import is_admin
from app.services.test_case_service import (
    list_test_cases,
    create_test_case,
    update_test_case,
    deactivate_test_case,
)


router = APIRouter(
    prefix="/admin/problems/{problem_id}/test-cases",
    tags=["Admin - Test Case Management"],
)


def require_admin(user: User) -> None:
    from fastapi import HTTPException

    if not is_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )


@router.get("", response_model=TestCaseListResponse)
def get_problem_test_cases(
    problem_id: UUID,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    is_active: bool | None = Query(None),
    is_sample: bool | None = Query(None),
):
    require_admin(current_user)

    return list_test_cases(
        db=db,
        problem_id=problem_id,
        page=page,
        page_size=page_size,
        is_active=is_active,
        is_sample=is_sample,
    )


@router.post(
    "",
    response_model=TestCaseResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_problem_test_case(
    problem_id: UUID,
    data: TestCaseCreate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return create_test_case(
        db=db,
        problem_id=problem_id,
        data=data,
    )


@router.patch("/{test_case_id}", response_model=TestCaseResponse)
def update_problem_test_case(
    problem_id: UUID,
    test_case_id: UUID,
    data: TestCaseUpdate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return update_test_case(
        db=db,
        problem_id=problem_id,
        test_case_id=test_case_id,
        data=data,
    )


@router.delete("/{test_case_id}", response_model=TestCaseResponse)
def disable_problem_test_case(
    problem_id: UUID,
    test_case_id: UUID,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return deactivate_test_case(
        db=db,
        problem_id=problem_id,
        test_case_id=test_case_id,
    )
