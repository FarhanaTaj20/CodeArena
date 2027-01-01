
from fastapi import APIRouter, Depends

from app.api.v1.endpoints.auth import get_current_user
from app.core.dependencies import DatabaseSession
from app.models.user import User
from app.schemas.statistics import (
    UserStatisticsResponse,
    UserStatisticsSummary,
)
from app.services.statistics_service import get_user_statistics


router = APIRouter(
    prefix="/statistics",
    tags=["User Statistics"],
)


@router.get(
    "/me",
    response_model=UserStatisticsResponse,
)
def my_statistics(
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    return get_user_statistics(
        db=db,
        user_id=current_user.id,
    )


@router.get(
    "/me/summary",
    response_model=UserStatisticsSummary,
)
def my_statistics_summary(
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    statistics = get_user_statistics(
        db=db,
        user_id=current_user.id,
    )

    return {
        "user_id": statistics.user_id,
        "total_submissions": statistics.total_submissions,
        "accepted_submissions": statistics.accepted_submissions,
        "problems_solved": statistics.problems_solved,
        "contests_participated": statistics.contests_participated,
        "acceptance_rate": statistics.acceptance_rate,
    }
