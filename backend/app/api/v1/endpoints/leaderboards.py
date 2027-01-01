
from uuid import UUID

from fastapi import APIRouter, HTTPException, Query, status

from app.core.dependencies import DatabaseSession
from app.models.contest import Contest
from app.schemas.leaderboard import (
    GlobalLeaderboardResponse,
    ContestLeaderboardResponse,
)
from app.services.leaderboard_service import (
    get_contest_leaderboard,
    get_global_leaderboard,
)


router = APIRouter(
    prefix="/leaderboards",
    tags=["Leaderboards"],
)


@router.get(
    "/global",
    response_model=GlobalLeaderboardResponse,
)
def global_leaderboard(
    db: DatabaseSession,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    search: str | None = Query(default=None, max_length=100),
):
    return get_global_leaderboard(
        db=db,
        page=page,
        page_size=page_size,
        search=search,
    )


@router.get(
    "/contests/{contest_id}",
    response_model=ContestLeaderboardResponse,
)
def contest_leaderboard(
    contest_id: UUID,
    db: DatabaseSession,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=100),
    search: str | None = Query(default=None, max_length=100),
):
    contest = db.get(Contest, contest_id)

    if contest is None or not contest.is_public:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contest not found.",
        )

    return get_contest_leaderboard(
        db=db,
        contest_id=contest_id,
        page=page,
        page_size=page_size,
        search=search,
    )
