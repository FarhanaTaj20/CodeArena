
import hashlib
import json
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.contest import Contest, ContestStatus
from app.models.contest_problem import ContestProblem
from app.models.contest_problem_snapshot import ContestProblemSnapshot
from app.models.problem import Problem, ProblemStatus
from app.models.problem_test_case import ProblemTestCase


def _get_editable_contest(db: Session, contest_id: UUID) -> Contest:
    contest = db.get(Contest, contest_id)

    if contest is None:
        raise HTTPException(status_code=404, detail="Contest not found.")

    if contest.status not in (ContestStatus.DRAFT, ContestStatus.SCHEDULED):
        raise HTTPException(
            status_code=409,
            detail="Problems cannot be changed after a contest starts.",
        )

    return contest


def list_contest_problems(db: Session, contest_id: UUID):
    contest = db.get(Contest, contest_id)

    if contest is None:
        raise HTTPException(status_code=404, detail="Contest not found.")

    return db.scalars(
        select(ContestProblem)
        .where(ContestProblem.contest_id == contest_id)
        .order_by(ContestProblem.problem_order)
    ).all()


def add_contest_problem(
    db: Session,
    contest_id: UUID,
    problem_id: UUID,
    problem_order: int,
    points: int,
    penalty_minutes: int,
):
    _get_editable_contest(db, contest_id)

    problem = db.get(Problem, problem_id)

    if problem is None or problem.status == ProblemStatus.ARCHIVED:
        raise HTTPException(status_code=404, detail="Problem not found.")

    existing = db.scalar(
        select(ContestProblem.id).where(
            ContestProblem.contest_id == contest_id,
            ContestProblem.problem_id == problem_id,
        )
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="This problem is already attached to the contest.",
        )

    active_cases = db.scalars(
        select(ProblemTestCase)
        .where(
            ProblemTestCase.problem_id == problem_id,
            ProblemTestCase.is_active.is_(True),
        )
        .order_by(ProblemTestCase.test_number)
    ).all()

    if not active_cases:
        raise HTTPException(
            status_code=422,
            detail="The problem must have at least one active test case.",
        )

    snapshot_data = {
        "title": problem.title,
        "statement": problem.statement,
        "difficulty": problem.difficulty.value,
        "constraints_text": problem.constraints_text,
        "input_format": problem.input_format,
        "output_format": problem.output_format,
        "time_limit_ms": problem.time_limit_ms,
        "memory_limit_mb": problem.memory_limit_mb,
        "test_cases": [
            {
                "test_number": case.test_number,
                "input_data": case.input_data,
                "expected_output": case.expected_output,
                "weight": case.weight,
            }
            for case in active_cases
        ],
    }

    canonical_data = json.dumps(
        snapshot_data,
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=False,
    )

    content_hash = hashlib.sha256(
        canonical_data.encode("utf-8")
    ).hexdigest()

    contest_problem = ContestProblem(
        contest_id=contest_id,
        problem_id=problem_id,
        problem_order=problem_order,
        points=points,
        penalty_minutes=penalty_minutes,
    )

    db.add(contest_problem)

    try:
        db.flush()

        snapshot = ContestProblemSnapshot(
            contest_problem_id=contest_problem.id,
            problem_id=problem_id,
            snapshot_version=1,
            source_problem_version=problem.version,
            snapshot_data=snapshot_data,
            content_hash=content_hash,
        )

        db.add(snapshot)
        db.commit()
        db.refresh(contest_problem)

        return contest_problem

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Contest problem order or problem assignment conflicts with an existing entry.",
        )


def update_contest_problem(
    db: Session,
    contest_id: UUID,
    contest_problem_id: UUID,
    changes: dict,
):
    _get_editable_contest(db, contest_id)

    item = db.scalar(
        select(ContestProblem).where(
            ContestProblem.id == contest_problem_id,
            ContestProblem.contest_id == contest_id,
        )
    )

    if item is None:
        raise HTTPException(status_code=404, detail="Contest problem not found.")

    for field, value in changes.items():
        setattr(item, field, value)

    try:
        db.commit()
        db.refresh(item)
        return item
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Contest problem order conflicts with another entry.",
        )
