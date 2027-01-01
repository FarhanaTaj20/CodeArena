
from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import text

from app.api.v1.endpoints.auth import get_current_user
from app.core.dependencies import DatabaseSession
from app.models.user import User
from app.models.submission import SubmissionStatus
from app.schemas.admin import (
    AdminStudentCreate,
    AdminStudentListResponse,
    AdminStudentResponse,
    AdminStudentStatusUpdate,
    AdminStudentUpdate,
    AdminStudentVerificationUpdate,
)
from app.schemas.submission import (
    AdminSubmissionDetailResponse,
    AdminSubmissionListResponse,
)
from app.security.rbac import is_admin
from app.security.csrf import validate_csrf_token
from app.services.admin_service import (
    create_student,
    list_students,
    update_student,
    update_student_status,
    update_student_verification,
)
from app.services.submission_service import (
    get_admin_submission,
    list_admin_submissions,
)
from app.db.redis import check_redis_connection
from app.workers.celery_app import celery_app


router = APIRouter(
    prefix="/admin",
    tags=["Administration"],
)


def require_admin(user: User) -> None:
    if not is_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )


def get_client_ip(request: Request) -> str | None:
    return request.client.host if request.client else None


@router.get(
    "/students",
    response_model=AdminStudentListResponse,
)
def get_students(
    request: Request,
    db: DatabaseSession,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None, max_length=100),
    is_active: bool | None = None,
    is_verified: bool | None = None,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)

    return list_students(
        db=db,
        page=page,
        page_size=page_size,
        search=search,
        is_active=is_active,
        is_verified=is_verified,
    )


@router.post(
    "/students",
    response_model=AdminStudentResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_student(
    payload: AdminStudentCreate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return create_student(
        db=db,
        actor=current_user,
        data=payload,
        ip_address=get_client_ip(request),
    )


@router.patch(
    "/students/{student_id}",
    response_model=AdminStudentResponse,
)
def edit_student(
    student_id: UUID,
    payload: AdminStudentUpdate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return update_student(
        db=db,
        actor=current_user,
        student_id=student_id,
        data=payload,
        ip_address=get_client_ip(request),
    )


@router.patch(
    "/students/{student_id}/status",
    response_model=AdminStudentResponse,
)
def change_student_status(
    student_id: UUID,
    payload: AdminStudentStatusUpdate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return update_student_status(
        db=db,
        actor=current_user,
        student_id=student_id,
        is_active=payload.is_active,
        ip_address=get_client_ip(request),
    )


@router.patch(
    "/students/{student_id}/verification",
    response_model=AdminStudentResponse,
)
def change_student_verification(
    student_id: UUID,
    payload: AdminStudentVerificationUpdate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return update_student_verification(
        db=db,
        actor=current_user,
        student_id=student_id,
        is_verified=payload.is_verified,
        ip_address=get_client_ip(request),
    )


@router.get(
    "/submissions",
    response_model=AdminSubmissionListResponse,
)
def get_admin_submissions(
    db: DatabaseSession,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None, max_length=200),
    submission_status: SubmissionStatus | None = Query(
        default=None,
        alias="status",
    ),
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)

    return list_admin_submissions(
        db=db,
        page=page,
        page_size=page_size,
        search=search,
        submission_status=submission_status,
    )


@router.get(
    "/submissions/{submission_id}",
    response_model=AdminSubmissionDetailResponse,
)
def get_admin_submission_detail(
    submission_id: UUID,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)

    return get_admin_submission(
        db=db,
        submission_id=submission_id,
    )


@router.get(
    "/system-health",
)
def get_system_health(
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)

    checked_at = datetime.now(timezone.utc).isoformat()

    services = {
        "api": {
            "status": "healthy",
            "message": "FastAPI is responding.",
        },
        "database": {
            "status": "unhealthy",
            "message": "PostgreSQL health check failed.",
        },
        "redis": {
            "status": "unhealthy",
            "message": "Redis health check failed.",
        },
        "celery_worker": {
            "status": "unhealthy",
            "message": "No Celery worker response received.",
            "workers": [],
        },
    }

    # PostgreSQL check
    try:
        db.execute(text("SELECT 1"))

        services["database"] = {
            "status": "healthy",
            "message": "PostgreSQL connection is successful.",
        }
    except Exception:
        services["database"]["message"] = (
            "PostgreSQL is not responding to the health check."
        )

    # Redis check
    try:
        if check_redis_connection():
            services["redis"] = {
                "status": "healthy",
                "message": "Redis is responding to PING.",
            }
    except Exception:
        services["redis"]["message"] = (
            "Redis is not responding to the health check."
        )

    # Celery worker check
    try:
        inspector = celery_app.control.inspect(timeout=1.0)
        worker_responses = inspector.ping() or {}
        worker_names = sorted(worker_responses.keys())

        if worker_names:
            services["celery_worker"] = {
                "status": "healthy",
                "message": f"{len(worker_names)} Celery worker(s) responding.",
                "workers": worker_names,
            }
        else:
            services["celery_worker"] = {
                "status": "unhealthy",
                "message": "No active Celery workers responded.",
                "workers": [],
            }
    except Exception:
        services["celery_worker"] = {
            "status": "unhealthy",
            "message": "Unable to contact Celery workers.",
            "workers": [],
        }

    all_healthy = all(
        service["status"] == "healthy"
        for service in services.values()
    )

    return {
        "status": "healthy" if all_healthy else "degraded",
        "checked_at": checked_at,
        "services": services,
    }
