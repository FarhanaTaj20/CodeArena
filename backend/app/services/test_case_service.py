from math import ceil
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.problem import Problem
from app.models.problem_test_case import ProblemTestCase
from app.schemas.test_case import TestCaseCreate, TestCaseUpdate


def _get_problem(db: Session, problem_id: UUID) -> Problem:
    problem = db.get(Problem, problem_id)
    if problem is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found.",
        )
    return problem


def _get_test_case(
    db: Session,
    problem_id: UUID,
    test_case_id: UUID,
) -> ProblemTestCase:
    test_case = db.scalar(
        select(ProblemTestCase).where(
            ProblemTestCase.id == test_case_id,
            ProblemTestCase.problem_id == problem_id,
        )
    )

    if test_case is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test case not found for this problem.",
        )

    return test_case


def _check_test_number(
    db: Session,
    problem_id: UUID,
    test_number: int,
    exclude_id: UUID | None = None,
) -> None:
    query = select(ProblemTestCase.id).where(
        ProblemTestCase.problem_id == problem_id,
        ProblemTestCase.test_number == test_number,
    )

    if exclude_id is not None:
        query = query.where(ProblemTestCase.id != exclude_id)

    if db.scalar(query) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This test number is already used by the problem.",
        )


def list_test_cases(
    db: Session,
    problem_id: UUID,
    page: int = 1,
    page_size: int = 20,
    is_active: bool | None = None,
    is_sample: bool | None = None,
):
    _get_problem(db, problem_id)

    query = select(ProblemTestCase).where(
        ProblemTestCase.problem_id == problem_id
    )

    if is_active is not None:
        query = query.where(ProblemTestCase.is_active.is_(is_active))

    if is_sample is not None:
        query = query.where(ProblemTestCase.is_sample.is_(is_sample))

    total = db.scalar(
        select(func.count()).select_from(query.subquery())
    ) or 0

    items = db.scalars(
        query.order_by(
            ProblemTestCase.test_number.asc(),
            ProblemTestCase.id.asc(),
        )
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    total_pages = ceil(total / page_size) if total else 0

    return {
        "items": items,
        "page": page,
        "page_size": page_size,
        "total": total,
        "total_pages": total_pages,
        "has_next": page < total_pages,
        "has_previous": page > 1 and total > 0,
    }


def create_test_case(
    db: Session,
    problem_id: UUID,
    data: TestCaseCreate,
) -> ProblemTestCase:
    _get_problem(db, problem_id)
    _check_test_number(db, problem_id, data.test_number)

    test_case = ProblemTestCase(
        problem_id=problem_id,
        **data.model_dump(),
    )

    try:
        db.add(test_case)
        db.commit()
        db.refresh(test_case)
        return test_case
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not create test case. Check for duplicate test numbers.",
        )


def update_test_case(
    db: Session,
    problem_id: UUID,
    test_case_id: UUID,
    data: TestCaseUpdate,
) -> ProblemTestCase:
    test_case = _get_test_case(db, problem_id, test_case_id)
    changes = data.model_dump(exclude_unset=True)

    if "test_number" in changes:
        _check_test_number(
            db,
            problem_id,
            changes["test_number"],
            exclude_id=test_case_id,
        )

    for field, value in changes.items():
        setattr(test_case, field, value)

    try:
        db.commit()
        db.refresh(test_case)
        return test_case
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not update test case.",
        )


def deactivate_test_case(
    db: Session,
    problem_id: UUID,
    test_case_id: UUID,
) -> ProblemTestCase:
    test_case = _get_test_case(db, problem_id, test_case_id)
    test_case.is_active = False

    db.commit()
    db.refresh(test_case)

    return test_case


def get_active_test_cases_for_execution(
    db: Session,
    problem_id: UUID,
) -> list[ProblemTestCase]:
    """
    Internal service function for the trusted execution worker.

    Never expose this result through a student-facing API.
    The execution worker receives both input and expected output
    so it can evaluate submissions.
    """
    _get_problem(db, problem_id)

    return list(
        db.scalars(
            select(ProblemTestCase)
            .where(
                ProblemTestCase.problem_id == problem_id,
                ProblemTestCase.is_active.is_(True),
            )
            .order_by(
                ProblemTestCase.test_number.asc(),
                ProblemTestCase.id.asc(),
            )
        ).all()
    )
