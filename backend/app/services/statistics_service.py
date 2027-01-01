
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from uuid import UUID

from sqlalchemy import case, func, select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.orm import Session

from app.models.contest_registration import (
    ContestRegistration,
    ContestRegistrationStatus,
)
from app.models.submission import Submission
from app.models.submission_result import (
    SubmissionResult,
    SubmissionVerdict,
)
from app.models.user_problem_progress import (
    ProblemProgressStatus,
    UserProblemProgress,
)
from app.models.user_statistics import UserStatistics


def calculate_user_statistics(
    db: Session,
    user_id: UUID,
) -> UserStatistics:
    """Recalculate and persist authoritative user statistics."""

    total_submissions = db.scalar(
        select(func.count(Submission.id)).where(
            Submission.user_id == user_id,
        )
    ) or 0

    result_query = (
        select(
            func.count(
                func.distinct(
                    case(
                        (
                            SubmissionResult.verdict
                            == SubmissionVerdict.ACCEPTED,
                            Submission.id,
                        )
                    )
                )
            ).label("accepted"),
            func.count(
                func.distinct(
                    case(
                        (
                            SubmissionResult.verdict
                            == SubmissionVerdict.WRONG_ANSWER,
                            Submission.id,
                        )
                    )
                )
            ).label("wrong"),
            func.coalesce(
                func.sum(
                    case(
                        (
                            (
                                SubmissionResult.verdict
                                == SubmissionVerdict.ACCEPTED
                            )
                            & Submission.contest_problem_snapshot_id.is_(None),
                            SubmissionResult.score,
                        ),
                        else_=0,
                    )
                ),
                0,
            ).label("practice_score"),
        )
        .join(
            Submission,
            Submission.id == SubmissionResult.submission_id,
        )
        .where(Submission.user_id == user_id)
    )

    result_data = db.execute(result_query).one()

    solved_count = db.scalar(
        select(func.count(UserProblemProgress.id)).where(
            UserProblemProgress.user_id == user_id,
            UserProblemProgress.status == ProblemProgressStatus.SOLVED,
        )
    ) or 0

    contests_count = db.scalar(
        select(
            func.count(func.distinct(ContestRegistration.contest_id))
        ).where(
            ContestRegistration.user_id == user_id,
            ContestRegistration.status == ContestRegistrationStatus.REGISTERED,
        )
    ) or 0

    last_submission_at = db.scalar(
        select(func.max(Submission.submitted_at)).where(
            Submission.user_id == user_id,
        )
    )

    total_submissions = int(total_submissions)
    accepted_submissions = int(result_data.accepted or 0)
    wrong_submissions = int(result_data.wrong or 0)

    acceptance_rate = (
        (
            Decimal(accepted_submissions)
            * Decimal("100")
            / Decimal(total_submissions)
        ).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        if total_submissions
        else Decimal("0.00")
    )

    total_score = int(
        Decimal(str(result_data.practice_score or 0)).quantize(
            Decimal("1"),
            rounding=ROUND_HALF_UP,
        )
    )

    values = {
        "user_id": user_id,
        "total_submissions": total_submissions,
        "accepted_submissions": accepted_submissions,
        "wrong_submissions": wrong_submissions,
        "problems_solved": int(solved_count),
        "contests_participated": int(contests_count),
        "total_score": total_score,
        "acceptance_rate": acceptance_rate,
        "last_submission_at": last_submission_at,
        "last_calculated_at": datetime.now(timezone.utc),
    }

    statement = pg_insert(UserStatistics).values(**values)

    statement = statement.on_conflict_do_update(
        index_elements=[UserStatistics.user_id],
        set_={
            "total_submissions": statement.excluded.total_submissions,
            "accepted_submissions": statement.excluded.accepted_submissions,
            "wrong_submissions": statement.excluded.wrong_submissions,
            "problems_solved": statement.excluded.problems_solved,
            "contests_participated": statement.excluded.contests_participated,
            "total_score": statement.excluded.total_score,
            "acceptance_rate": statement.excluded.acceptance_rate,
            "last_submission_at": statement.excluded.last_submission_at,
            "last_calculated_at": statement.excluded.last_calculated_at,
        },
    )

    db.execute(statement)
    db.commit()

    statistics = db.scalar(
        select(UserStatistics).where(
            UserStatistics.user_id == user_id,
        )
    )

    if statistics is None:
        raise RuntimeError("Unable to retrieve calculated user statistics.")

    return statistics


def get_user_statistics(
    db: Session,
    user_id: UUID,
) -> UserStatistics:
    return calculate_user_statistics(db=db, user_id=user_id)


def refresh_user_statistics(user_id: UUID) -> None:
    """Refresh statistics in an independent database session."""

    from app.db.session import SessionLocal

    with SessionLocal() as db:
        calculate_user_statistics(db=db, user_id=user_id)
