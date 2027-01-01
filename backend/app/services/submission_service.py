
import logging
from datetime import datetime, timezone
from math import ceil
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.problem import Problem, ProblemStatus
from app.models.problem_language import ProblemLanguage
from app.models.programming_language import ProgrammingLanguage
from app.models.submission import Submission, SubmissionStatus
from app.models.submission_event import SubmissionEvent
from app.models.submission_result import SubmissionResult
from app.models.contest import Contest
from app.models.contest_problem import ContestProblem
from app.models.contest_problem_snapshot import ContestProblemSnapshot
from app.models.contest_registration import ContestRegistration
from app.models.user import User
from app.workers.queue import publish_submission


logger = logging.getLogger("codearena.submissions")


def _enum_value(value) -> str:
    return str(getattr(value, "value", value)).upper()


def create_submission(
    db: Session,
    user_id: UUID,
    problem_id: UUID,
    language_id: UUID,
    source_code: str,
    contest_problem_id: UUID | None = None,
) -> Submission:

    contest_snapshot_id = None

    if contest_problem_id is not None:
        contest_problem = (
            db.query(ContestProblem)
            .filter(
                ContestProblem.id == contest_problem_id,
                ContestProblem.problem_id == problem_id,
            )
            .first()
        )

        if not contest_problem:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contest problem not found.",
            )

        contest = (
            db.query(Contest)
            .filter(Contest.id == contest_problem.contest_id)
            .first()
        )

        if not contest:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Contest not found.",
            )

        contest_status = _enum_value(contest.status)

        if contest_status not in {"SCHEDULED", "ONGOING"}:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This contest is not accepting submissions.",
            )

        now = datetime.now(timezone.utc)

        if now < contest.start_at or now >= contest.end_at:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Contest is outside its submission period.",
            )

        registration = (
            db.query(ContestRegistration)
            .filter(
                ContestRegistration.contest_id == contest.id,
                ContestRegistration.user_id == user_id,
            )
            .first()
        )

        if (
            not registration
            or _enum_value(registration.status) != "REGISTERED"
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You must be registered for this contest.",
            )

        snapshot = (
            db.query(ContestProblemSnapshot)
            .filter(
                ContestProblemSnapshot.contest_problem_id
                == contest_problem.id,
                ContestProblemSnapshot.problem_id == problem_id,
            )
            .order_by(
                ContestProblemSnapshot.snapshot_version.desc()
            )
            .first()
        )

        if not snapshot:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Contest problem snapshot is unavailable.",
            )

        contest_snapshot_id = snapshot.id

    else:
        problem = (
            db.query(Problem)
            .filter(
                Problem.id == problem_id,
                Problem.status == ProblemStatus.PUBLISHED,
                Problem.is_public.is_(True),
            )
            .first()
        )

        if not problem:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Problem not found or unavailable.",
            )

    language = (
        db.query(ProgrammingLanguage)
        .filter(
            ProgrammingLanguage.id == language_id,
            ProgrammingLanguage.is_enabled.is_(True),
        )
        .first()
    )

    if not language:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Programming language is unavailable.",
        )

    supported_language = (
        db.query(ProblemLanguage)
        .filter(
            ProblemLanguage.problem_id == problem_id,
            ProblemLanguage.language_id == language_id,
        )
        .first()
    )

    if not supported_language:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This programming language is not enabled for the problem.",
        )

    submission = Submission(
        user_id=user_id,
        problem_id=problem_id,
        language_id=language_id,
        contest_problem_snapshot_id=contest_snapshot_id,
        source_code=source_code,
        language_version=language.version,
        status=SubmissionStatus.QUEUED,
    )

    db.add(submission)
    db.flush()

    event = SubmissionEvent(
        submission_id=submission.id,
        event_type="queued",
        previous_status=None,
        new_status=SubmissionStatus.QUEUED.value,
        message="Submission received and waiting for execution.",
    )

    db.add(event)

    try:
        db.commit()
        db.refresh(submission)
    except Exception:
        db.rollback()
        raise

    published = publish_submission(submission.id)

    if not published:
        logger.warning(
            "Submission %s is saved but not yet dispatched. "
            "The recovery dispatcher will retry.",
            submission.id,
        )

    return submission


def list_user_submissions(
    db: Session,
    user_id: UUID,
    page: int = 1,
    page_size: int = 20,
    problem_id: UUID | None = None,
    language_id: UUID | None = None,
    submission_status: SubmissionStatus | None = None,
):
    query = db.query(Submission).filter(
        Submission.user_id == user_id,
        Submission.contest_problem_snapshot_id.is_(None),
    )

    if problem_id:
        query = query.filter(Submission.problem_id == problem_id)

    if language_id:
        query = query.filter(Submission.language_id == language_id)

    if submission_status:
        query = query.filter(Submission.status == submission_status)

    total = query.count()

    submissions = (
        query.order_by(Submission.submitted_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    results_by_submission = {}

    if submissions:
        submission_ids = [item.id for item in submissions]

        results = (
            db.query(SubmissionResult)
            .filter(SubmissionResult.submission_id.in_(submission_ids))
            .all()
        )

        results_by_submission = {
            result.submission_id: result for result in results
        }

    for submission in submissions:
        submission.result = results_by_submission.get(submission.id)

    return {
        "items": submissions,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": ceil(total / page_size) if total else 0,
    }


def get_user_submission(
    db: Session,
    user_id: UUID,
    submission_id: UUID,
) -> Submission:
    submission = (
        db.query(Submission)
        .filter(
            Submission.id == submission_id,
            Submission.user_id == user_id,
            Submission.contest_problem_snapshot_id.is_(None),
        )
        .first()
    )

    if not submission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Submission not found.",
        )

    submission.result = (
        db.query(SubmissionResult)
        .filter(
            SubmissionResult.submission_id == submission.id
        )
        .first()
    )

    return submission


def list_admin_submissions(
    db: Session,
    page: int = 1,
    page_size: int = 20,
    search: str | None = None,
    submission_status: SubmissionStatus | None = None,
):
    query = (
        db.query(
            Submission,
            User.username.label("username"),
            User.email.label("email"),
            Problem.title.label("problem_title"),
            Problem.slug.label("problem_slug"),
            ProgrammingLanguage.name.label("language_name"),
            ProgrammingLanguage.slug.label("language_slug"),
        )
        .join(User, User.id == Submission.user_id)
        .join(Problem, Problem.id == Submission.problem_id)
        .join(
            ProgrammingLanguage,
            ProgrammingLanguage.id == Submission.language_id,
        )
    )

    if submission_status:
        query = query.filter(Submission.status == submission_status)

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                User.username.ilike(term),
                User.email.ilike(term),
                Problem.title.ilike(term),
                Problem.slug.ilike(term),
                ProgrammingLanguage.name.ilike(term),
            )
        )

    total = query.count()

    rows = (
        query.order_by(Submission.submitted_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    submission_ids = [row.Submission.id for row in rows]

    results_by_submission = {}

    if submission_ids:
        results = (
            db.query(SubmissionResult)
            .filter(SubmissionResult.submission_id.in_(submission_ids))
            .all()
        )
        results_by_submission = {
            result.submission_id: result for result in results
        }

    items = []

    for row in rows:
        submission = row.Submission

        items.append({
            "id": submission.id,
            "user_id": submission.user_id,
            "username": row.username,
            "email": row.email,
            "problem_id": submission.problem_id,
            "problem_title": row.problem_title,
            "problem_slug": row.problem_slug,
            "language_id": submission.language_id,
            "language_name": row.language_name,
            "language_slug": row.language_slug,
            "language_version": submission.language_version,
            "status": submission.status,
            "submitted_at": submission.submitted_at,
            "started_at": submission.started_at,
            "completed_at": submission.completed_at,
            "is_contest_submission": (
                submission.contest_problem_snapshot_id is not None
            ),
            "result": results_by_submission.get(submission.id),
        })

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": ceil(total / page_size) if total else 0,
        "has_next": page * page_size < total,
        "has_previous": page > 1,
    }


def get_admin_submission(
    db: Session,
    submission_id: UUID,
):
    row = (
        db.query(
            Submission,
            User.username.label("username"),
            User.email.label("email"),
            Problem.title.label("problem_title"),
            Problem.slug.label("problem_slug"),
            ProgrammingLanguage.name.label("language_name"),
            ProgrammingLanguage.slug.label("language_slug"),
        )
        .join(User, User.id == Submission.user_id)
        .join(Problem, Problem.id == Submission.problem_id)
        .join(
            ProgrammingLanguage,
            ProgrammingLanguage.id == Submission.language_id,
        )
        .filter(Submission.id == submission_id)
        .first()
    )

    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Submission not found.",
        )

    submission = row.Submission

    result = (
        db.query(SubmissionResult)
        .filter(SubmissionResult.submission_id == submission.id)
        .first()
    )

    events = (
        db.query(SubmissionEvent)
        .filter(SubmissionEvent.submission_id == submission.id)
        .order_by(SubmissionEvent.created_at.asc())
        .all()
    )

    return {
        "id": submission.id,
        "user_id": submission.user_id,
        "username": row.username,
        "email": row.email,
        "problem_id": submission.problem_id,
        "problem_title": row.problem_title,
        "problem_slug": row.problem_slug,
        "language_id": submission.language_id,
        "language_name": row.language_name,
        "language_slug": row.language_slug,
        "language_version": submission.language_version,
        "status": submission.status,
        "submitted_at": submission.submitted_at,
        "started_at": submission.started_at,
        "completed_at": submission.completed_at,
        "is_contest_submission": (
            submission.contest_problem_snapshot_id is not None
        ),
        "result": result,
        "source_code": submission.source_code,
        "events": events,
    }
