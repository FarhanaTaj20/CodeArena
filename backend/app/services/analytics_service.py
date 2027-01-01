
from datetime import date, datetime, timedelta, timezone

from sqlalchemy import Date, cast, extract, func, select
from sqlalchemy.orm import Session

from app.models.contest import Contest
from app.models.contest_registration import ContestRegistration
from app.models.problem import Problem, ProblemDifficulty, ProblemStatus
from app.models.submission import Submission
from app.models.submission_result import SubmissionResult, SubmissionVerdict
from app.models.user import User
from app.models.user_activity import UserActivity
from app.schemas.analytics import PlatformAnalyticsSummary


def get_platform_summary(db: Session) -> PlatformAnalyticsSummary:
    total_users = db.scalar(
        select(func.count(User.id))
    ) or 0

    total_students = db.scalar(
        select(func.count(User.id)).where(
            User.is_admin.is_(False)
        )
    ) or 0

    total_admins = db.scalar(
        select(func.count(User.id)).where(
            User.is_admin.is_(True)
        )
    ) or 0

    active_users = db.scalar(
        select(func.count(User.id)).where(
            User.is_active.is_(True)
        )
    ) or 0

    total_problems = db.scalar(
        select(func.count(Problem.id))
    ) or 0

    published_problems = db.scalar(
        select(func.count(Problem.id)).where(
            Problem.status == ProblemStatus.PUBLISHED
        )
    ) or 0

    total_submissions = db.scalar(
        select(func.count(Submission.id))
    ) or 0

    accepted_submissions = db.scalar(
        select(func.count(SubmissionResult.id)).where(
            SubmissionResult.verdict == SubmissionVerdict.ACCEPTED
        )
    ) or 0

    total_contests = db.scalar(
        select(func.count(Contest.id))
    ) or 0

    return PlatformAnalyticsSummary(
        total_users=total_users,
        total_students=total_students,
        total_admins=total_admins,
        active_users=active_users,
        total_problems=total_problems,
        published_problems=published_problems,
        total_submissions=total_submissions,
        accepted_submissions=accepted_submissions,
        total_contests=total_contests,
    )


def get_student_growth_chart(
    db: Session,
    days: int = 30,
) -> list[dict]:
    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=days - 1)

    daily_counts = db.execute(
        select(
            cast(User.created_at, Date).label("day"),
            func.count(User.id).label("count"),
        )
        .where(
            User.is_admin.is_(False),
            cast(User.created_at, Date) >= start_date,
            cast(User.created_at, Date) <= today,
        )
        .group_by(cast(User.created_at, Date))
        .order_by(cast(User.created_at, Date))
    ).all()

    counts_by_day = {
        row.day: row.count
        for row in daily_counts
    }

    previous_total = db.scalar(
        select(func.count(User.id)).where(
            User.is_admin.is_(False),
            cast(User.created_at, Date) < start_date,
        )
    ) or 0

    running_total = previous_total
    chart = []

    for offset in range(days):
        current_day = start_date + timedelta(days=offset)
        running_total += counts_by_day.get(current_day, 0)

        chart.append({
            "date": current_day.isoformat(),
            "new_students": counts_by_day.get(current_day, 0),
            "total_students": running_total,
        })

    return chart


def get_submission_activity_chart(
    db: Session,
    days: int = 30,
) -> list[dict]:
    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=days - 1)

    rows = db.execute(
        select(
            cast(Submission.submitted_at, Date).label("day"),
            func.count(Submission.id).label("total"),
        )
        .where(
            cast(Submission.submitted_at, Date) >= start_date,
            cast(Submission.submitted_at, Date) <= today,
        )
        .group_by(cast(Submission.submitted_at, Date))
        .order_by(cast(Submission.submitted_at, Date))
    ).all()

    counts = {row.day: row.total for row in rows}

    return [
        {
            "date": (start_date + timedelta(days=offset)).isoformat(),
            "submissions": counts.get(
                start_date + timedelta(days=offset),
                0,
            ),
        }
        for offset in range(days)
    ]


def get_verdict_distribution(db: Session) -> list[dict]:
    rows = db.execute(
        select(
            SubmissionResult.verdict,
            func.count(SubmissionResult.id),
        )
        .group_by(SubmissionResult.verdict)
        .order_by(SubmissionResult.verdict)
    ).all()

    return [
        {
            "verdict": verdict.value,
            "count": count,
        }
        for verdict, count in rows
    ]


def get_problem_difficulty_distribution(db: Session) -> list[dict]:
    rows = db.execute(
        select(
            Problem.difficulty,
            func.count(Problem.id),
        )
        .where(
            Problem.status == ProblemStatus.PUBLISHED
        )
        .group_by(Problem.difficulty)
    ).all()

    counts = {
        difficulty: count
        for difficulty, count in rows
    }

    return [
        {
            "difficulty": difficulty.value,
            "count": counts.get(difficulty, 0),
        }
        for difficulty in ProblemDifficulty
    ]


def get_contest_participation_chart(
    db: Session,
    months: int = 12,
) -> list[dict]:
    today = datetime.now(timezone.utc).date()
    first_month = today.replace(day=1)

    month_starts = []

    for offset in range(months - 1, -1, -1):
        year = first_month.year
        month = first_month.month - offset

        while month <= 0:
            month += 12
            year -= 1

        month_starts.append(date(year, month, 1))

    start_date = month_starts[0]

    # Extract year and month separately to avoid PostgreSQL
    # GROUP BY errors caused by date_trunc bind parameters.
    registration_year = extract(
        "year",
        ContestRegistration.registered_at,
    )

    registration_month = extract(
        "month",
        ContestRegistration.registered_at,
    )

    rows = db.execute(
        select(
            registration_year.label("year"),
            registration_month.label("month"),
            func.count(ContestRegistration.id).label("participants"),
        )
        .where(
            ContestRegistration.registered_at >= start_date
        )
        .group_by(
            registration_year,
            registration_month,
        )
        .order_by(
            registration_year,
            registration_month,
        )
    ).all()

    counts = {
        date(int(row.year), int(row.month), 1): row.participants
        for row in rows
    }

    return [
        {
            "month": month.isoformat(),
            "participants": counts.get(month, 0),
        }
        for month in month_starts
    ]


def get_daily_activity_chart(
    db: Session,
    days: int = 30,
) -> list[dict]:
    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=days - 1)

    rows = db.execute(
        select(
            UserActivity.activity_date,
            func.sum(UserActivity.submissions_count),
            func.sum(UserActivity.accepted_count),
            func.sum(UserActivity.problems_solved),
        )
        .where(
            UserActivity.activity_date >= start_date,
            UserActivity.activity_date <= today,
        )
        .group_by(UserActivity.activity_date)
        .order_by(UserActivity.activity_date)
    ).all()

    activity = {
        row[0]: {
            "submissions": int(row[1] or 0),
            "accepted": int(row[2] or 0),
            "problems_solved": int(row[3] or 0),
        }
        for row in rows
    }

    return [
        {
            "date": (start_date + timedelta(days=offset)).isoformat(),
            **activity.get(
                start_date + timedelta(days=offset),
                {
                    "submissions": 0,
                    "accepted": 0,
                    "problems_solved": 0,
                },
            ),
        }
        for offset in range(days)
    ]


def get_admin_dashboard_analytics(
    db: Session,
) -> dict:
    return {
        "summary": get_platform_summary(db).model_dump(),
        "student_growth": get_student_growth_chart(db),
        "submission_activity": get_submission_activity_chart(db),
        "submission_verdicts": get_verdict_distribution(db),
        "problem_difficulty": get_problem_difficulty_distribution(db),
        "contest_participation": get_contest_participation_chart(db),
        "daily_activity": get_daily_activity_chart(db),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }
