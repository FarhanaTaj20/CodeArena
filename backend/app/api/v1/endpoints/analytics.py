
from fastapi import APIRouter, Depends, HTTPException, status

from app.api.v1.endpoints.auth import get_current_user
from app.core.dependencies import DatabaseSession
from app.models.user import User
from app.schemas.analytics import PlatformAnalyticsSummary
from app.security.rbac import is_admin
from app.services.analytics_service import (
    get_admin_dashboard_analytics,
    get_platform_summary,
)


router = APIRouter(
    prefix="/analytics",
    tags=["Platform Analytics"],
)


def require_admin(user: User) -> None:
    if not is_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )


@router.get(
    "/admin/summary",
    response_model=PlatformAnalyticsSummary,
)
def admin_platform_summary(
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    return get_platform_summary(db)


@router.get("/admin/dashboard")
def admin_dashboard_analytics(
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    return get_admin_dashboard_analytics(db)
