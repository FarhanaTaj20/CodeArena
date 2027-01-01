from collections import defaultdict
from decimal import Decimal
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.contest import Contest
from app.models.contest_problem import ContestProblem
from app.models.contest_problem_snapshot import ContestProblemSnapshot
from app.models.contest_registration import (
    ContestRegistration,
    ContestRegistrationStatus,
)
from app.models.contest_standing import ContestStanding
from app.models.submission import Submission
from app.models.submission_result import (
    SubmissionResult,
    SubmissionVerdict,
)
from app.models.user import User


def recalculate_contest_standings(
    db: Session,
    contest_id: UUID,
) -> None:
    """
    Recalculate standings for every registered participant.

    Scoring:
    - Points are awarded once per solved problem.
    - Only the first accepted submission counts.
    - Wrong answers before the first acceptance add penalty.
    - Unsolved problems add no penalty.
    """

    contest = db.execute(
        select(Contest)
        .where(Contest.id == contest_id)
        .with_for_update()
    ).scalar_one_or_none()

    if contest is None:
        return

    registrations = db.execute(
        select(ContestRegistration, User)
        .join(User, User.id == ContestRegistration.user_id)
        .where(
            ContestRegistration.contest_id == contest_id,
            ContestRegistration.status
            == ContestRegistrationStatus.REGISTERED,
            User.is_active.is_(True),
        )
    ).all()

    problems = db.execute(
        select(ContestProblem)
        .where(ContestProblem.contest_id == contest_id)
        .order_by(ContestProblem.problem_order)
    ).scalars().all()

    participant_data = {
        registration.user_id: {
            "username": user.username,
            "score": Decimal("0"),
            "problems_solved": 0,
            "penalty_minutes": 0,
            "last_accepted_at": None,
        }
        for registration, user in registrations
    }

    if not participant_data:
        return

    problem_map = {
        problem.id: problem
        for problem in problems
    }

    submissions = db.execute(
        select(
            Submission.user_id,
            ContestProblem.id,
            Submission.submitted_at,
            SubmissionResult.verdict,
        )
        .join(
            ContestProblemSnapshot,
            ContestProblemSnapshot.id
            == Submission.contest_problem_snapshot_id,
        )
        .join(
            ContestProblem,
            ContestProblem.id
            == ContestProblemSnapshot.contest_problem_id,
        )
        .join(
            SubmissionResult,
            SubmissionResult.submission_id == Submission.id,
        )
        .where(
            ContestProblem.contest_id == contest_id,
            Submission.user_id.in_(participant_data.keys()),
        )
        .order_by(Submission.submitted_at.asc())
    ).all()

    grouped = defaultdict(lambda: defaultdict(list))

    for user_id, problem_id, submitted_at, verdict in submissions:
        grouped[user_id][problem_id].append(
            (submitted_at, verdict)
        )

    for user_id, user_data in participant_data.items():

        for problem_id, problem in problem_map.items():

            attempts = grouped[user_id].get(problem_id, [])

            first_accepted = None

            for submitted_at, verdict in attempts:
                if verdict == SubmissionVerdict.ACCEPTED:
                    first_accepted = submitted_at
                    break

            if first_accepted is None:
                continue

            wrong_attempts = sum(
                1
                for submitted_at, verdict in attempts
                if (
                    submitted_at < first_accepted
                    and verdict == SubmissionVerdict.WRONG_ANSWER
                )
            )

            elapsed_minutes = max(
                0,
                int(
                    (
                        first_accepted - contest.start_at
                    ).total_seconds() // 60
                ),
            )

            penalty = (
                elapsed_minutes
                + wrong_attempts * problem.penalty_minutes
            )

            user_data["score"] += Decimal(str(problem.points))
            user_data["problems_solved"] += 1
            user_data["penalty_minutes"] += penalty

            previous = user_data["last_accepted_at"]

            if previous is None or first_accepted > previous:
                user_data["last_accepted_at"] = first_accepted

    existing = db.execute(
        select(ContestStanding).where(
            ContestStanding.contest_id == contest_id
        )
    ).scalars().all()

    existing_by_user = {
        standing.user_id: standing
        for standing in existing
    }

    ranking = sorted(
        participant_data.items(),
        key=lambda item: (
            -item[1]["score"],
            -item[1]["problems_solved"],
            item[1]["penalty_minutes"],
            (
                item[1]["last_accepted_at"] is None,
                item[1]["last_accepted_at"],
            ),
            item[1]["username"].lower(),
        ),
    )

    for rank, (user_id, data) in enumerate(ranking, start=1):

        standing = existing_by_user.get(user_id)

        if standing is None:
            standing = ContestStanding(
                contest_id=contest_id,
                user_id=user_id,
            )
            db.add(standing)

        standing.rank = rank
        standing.score = data["score"]
        standing.problems_solved = data["problems_solved"]
        standing.penalty_minutes = data["penalty_minutes"]
        standing.last_accepted_at = data["last_accepted_at"]

    db.flush()