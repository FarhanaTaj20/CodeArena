
import logging
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.contest import Contest, ContestStatus
from app.models.contest_standing import ContestStanding
from app.models.rating_history import RatingHistory
from app.models.user import User
from app.models.user_rating import UserRating

logger = logging.getLogger(__name__)

INITIAL_RATING = Decimal("1200.00")
K_FACTOR = Decimal("32.00")
RATING_SCALE = Decimal("0.01")


def _round_rating(value: Decimal) -> Decimal:
    return value.quantize(
        RATING_SCALE,
        rounding=ROUND_HALF_UP,
    )


def _expected_score(
    player_rating: Decimal,
    opponent_rating: Decimal,
) -> Decimal:
    difference = float(
        (opponent_rating - player_rating) / Decimal("400")
    )
    expected = 1.0 / (1.0 + (10.0 ** difference))
    return Decimal(str(expected))


def apply_contest_ratings(
    db: Session,
    contest_id: UUID,
) -> str:
    """
    Apply pairwise Elo ratings after a contest is completed.

    Initial rating: 1200
    K-factor: 32
    Equal ranks are treated as draws.

    This function does not commit.
    The caller owns the transaction.
    """

    contest = db.scalar(
        select(Contest)
        .where(Contest.id == contest_id)
        .with_for_update()
    )

    if contest is None:
        raise ValueError("Contest not found.")

    if contest.status != ContestStatus.COMPLETED:
        raise ValueError(
            "Ratings can only be applied to completed contests."
        )

    standings = db.scalars(
        select(ContestStanding)
        .where(
            ContestStanding.contest_id == contest_id,
            ContestStanding.rank.is_not(None),
        )
        .order_by(
            ContestStanding.rank.asc(),
            ContestStanding.user_id.asc(),
        )
    ).all()

    if not standings:
        return "no_participants"

    user_ids = [standing.user_id for standing in standings]

    # Lock users in a consistent order to prevent concurrent
    # contests from creating duplicate rating records.
    db.scalars(
        select(User)
        .where(User.id.in_(user_ids))
        .order_by(User.id)
        .with_for_update()
    ).all()

    existing_history = db.scalars(
        select(RatingHistory).where(
            RatingHistory.contest_id == contest_id
        )
    ).all()

    if existing_history:
        existing_user_ids = {
            history.user_id for history in existing_history
        }

        if existing_user_ids == set(user_ids):
            return "already_rated"

        raise RuntimeError(
            "Incomplete rating history exists for this contest."
        )

    ratings = db.scalars(
        select(UserRating)
        .where(UserRating.user_id.in_(user_ids))
        .order_by(UserRating.user_id)
        .with_for_update()
    ).all()

    ratings_by_user = {
        rating.user_id: rating
        for rating in ratings
    }

    # Create initial ratings for participants who have never
    # participated in a rated contest.
    for user_id in user_ids:
        if user_id not in ratings_by_user:
            rating = UserRating(
                user_id=user_id,
                rating=INITIAL_RATING,
                highest_rating=INITIAL_RATING,
                lowest_rating=INITIAL_RATING,
                rated_contests_count=0,
            )
            db.add(rating)
            ratings_by_user[user_id] = rating

    db.flush()

    # Take a snapshot before calculating any rating changes.
    old_ratings = {
        user_id: Decimal(
            str(ratings_by_user[user_id].rating)
        )
        for user_id in user_ids
    }

    changes = {}

    for standing in standings:
        player_id = standing.user_id
        player_rank = standing.rank
        player_rating = old_ratings[player_id]

        if len(standings) == 1:
            changes[player_id] = Decimal("0.00")
            continue

        actual_total = Decimal("0")
        expected_total = Decimal("0")
        opponent_count = 0

        for opponent in standings:
            if opponent.user_id == player_id:
                continue

            opponent_rating = old_ratings[opponent.user_id]

            if player_rank < opponent.rank:
                actual_score = Decimal("1")
            elif player_rank == opponent.rank:
                actual_score = Decimal("0.5")
            else:
                actual_score = Decimal("0")

            actual_total += actual_score

            expected_total += _expected_score(
                player_rating,
                opponent_rating,
            )

            opponent_count += 1

        actual_average = actual_total / opponent_count
        expected_average = expected_total / opponent_count

        changes[player_id] = _round_rating(
            K_FACTOR * (actual_average - expected_average)
        )

    rated_at = datetime.now(timezone.utc)

    for standing in standings:
        user_id = standing.user_id
        user_rating = ratings_by_user[user_id]

        old_rating = old_ratings[user_id]
        calculated_change = changes[user_id]

        new_rating = max(
            Decimal("0.00"),
            _round_rating(old_rating + calculated_change),
        )

        # Store the actual change after applying the zero-rating floor.
        actual_change = _round_rating(new_rating - old_rating)

        user_rating.rating = new_rating
        user_rating.highest_rating = max(
            Decimal(str(user_rating.highest_rating)),
            new_rating,
        )
        user_rating.lowest_rating = min(
            Decimal(str(user_rating.lowest_rating)),
            new_rating,
        )
        user_rating.rated_contests_count = (
            user_rating.rated_contests_count or 0
        ) + 1
        user_rating.last_rated_at = rated_at

        db.add(
            RatingHistory(
                user_id=user_id,
                contest_id=contest_id,
                old_rating=old_rating,
                new_rating=new_rating,
                rating_change=actual_change,
                contest_rank=standing.rank,
                rated_at=rated_at,
            )
        )

    db.flush()

    logger.info(
        "Applied Elo ratings for contest %s to %s participants.",
        contest_id,
        len(standings),
    )

    return "rated"
