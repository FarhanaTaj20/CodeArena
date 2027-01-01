from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    Request,
    status,
)
from sqlalchemy.orm import Session

from app.api.v1.endpoints.auth import get_current_user
from app.core.dependencies import get_db
from app.models.user import User
from app.models.submission import SubmissionStatus
from app.schemas.submission import (
    SubmissionCreate,
    SubmissionDetailResponse,
    SubmissionListResponse,
)
from app.security.csrf import validate_csrf_token
from app.services.submission_service import (
    create_submission,
    get_user_submission,
    list_user_submissions,
)


router = APIRouter(
    prefix="/submissions",
    tags=["Student Submissions"],
)


def require_student(user: User):
    if user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Student access required.",
        )


@router.post(
    "",
    response_model=SubmissionDetailResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_solution(
    payload: SubmissionCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_student(current_user)
    validate_csrf_token(request)

    return create_submission(
        db=db,
        user_id=current_user.id,
        problem_id=payload.problem_id,
        language_id=payload.language_id,
        source_code=payload.source_code,
        contest_problem_id=payload.contest_problem_id,
    )


@router.get(
    "",
    response_model=SubmissionListResponse,
)
def read_my_submissions(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    problem_id: UUID | None = None,
    language_id: UUID | None = None,
    submission_status: SubmissionStatus | None = Query(
        default=None,
        alias="status",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_student(current_user)

    return list_user_submissions(
        db=db,
        user_id=current_user.id,
        page=page,
        page_size=page_size,
        problem_id=problem_id,
        language_id=language_id,
        submission_status=submission_status,
    )


@router.get(
    "/{submission_id}",
    response_model=SubmissionDetailResponse,
)
def read_submission(
    submission_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_student(current_user)

    return get_user_submission(
        db=db,
        user_id=current_user.id,
        submission_id=submission_id,
    )