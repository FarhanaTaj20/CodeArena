
from decimal import Decimal
from uuid import UUID

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.contest_standing import ContestStanding
from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.user_rating import UserRating


INITIAL_RATING = Decimal("1200.00")


def get_global_leaderboard(
    db: Session,
    page: int = 1,
    page_size: int = 50,
    search: str | None = None,
):
    query = (
        select(User, UserProfile, UserRating)
        .outerjoin(UserProfile, UserProfile.user_id == User.id)
        .outerjoin(UserRating, UserRating.user_id == User.id)
        .where(User.is_active.is_(True))
    )

    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            or_(
                User.username.ilike(term),
                UserProfile.display_name.ilike(term),
            )
        )

    total_query = select(func.count()).select_from(
        query.order_by(None).subquery()
    )
    total = db.scalar(total_query) or 0

    rows = db.execute(
        query.order_by(
            func.coalesce(UserRating.rating, INITIAL_RATING).desc(),
            func.coalesce(UserRating.highest_rating, INITIAL_RATING).desc(),
            User.username.asc(),
        )
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    items = []

    for index, (user, profile, rating) in enumerate(
        rows,
        start=(page - 1) * page_size + 1,
    ):
        items.append(
            {
                "rank": index,
                "user_id": user.id,
                "username": user.username,
                "display_name": profile.display_name if profile else None,
                "avatar_url": profile.avatar_url if profile else None,
                "rating": rating.rating if rating else INITIAL_RATING,
                "highest_rating": (
                    rating.highest_rating if rating else INITIAL_RATING
                ),
                "rated_contests_count": (
                    rating.rated_contests_count if rating else 0
                ),
            }
        )

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
    }


def get_contest_leaderboard(
    db: Session,
    contest_id: UUID,
    page: int = 1,
    page_size: int = 50,
    search: str | None = None,
):
    query = (
        select(ContestStanding, User, UserProfile)
        .join(User, User.id == ContestStanding.user_id)
        .outerjoin(UserProfile, UserProfile.user_id == User.id)
        .where(
            ContestStanding.contest_id == contest_id,
            User.is_active.is_(True),
        )
    )

    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            or_(
                User.username.ilike(term),
                UserProfile.display_name.ilike(term),
            )
        )

    total_query = select(func.count()).select_from(
        query.order_by(None).subquery()
    )
    total = db.scalar(total_query) or 0

    rows = db.execute(
        query.order_by(
            ContestStanding.rank.asc().nullslast(),
            ContestStanding.score.desc(),
            ContestStanding.problems_solved.desc(),
            ContestStanding.penalty_minutes.asc(),
            ContestStanding.last_accepted_at.asc().nullslast(),
            User.username.asc(),
        )
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    items = []

    for index, (standing, user, profile) in enumerate(
        rows,
        start=(page - 1) * page_size + 1,
    ):
        items.append(
            {
                "rank": (
                    standing.rank
                    if standing.rank is not None and standing.rank >= 1
                    else index
                ),
                "user_id": user.id,
                "username": user.username,
                "display_name": profile.display_name if profile else None,
                "avatar_url": profile.avatar_url if profile else None,
                "score": standing.score,
                "problems_solved": standing.problems_solved,
                "penalty_minutes": standing.penalty_minutes,
                "last_accepted_at": standing.last_accepted_at,
            }
        )

    return {
        "contest_id": contest_id,
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
    }
