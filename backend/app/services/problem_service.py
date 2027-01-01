
from math import ceil
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.problem import Problem, ProblemStatus
from app.models.problem_language import ProblemLanguage
from app.models.programming_language import ProgrammingLanguage
from app.schemas.problem import ProblemCreate, ProblemUpdate


def _get_problem_or_404(db: Session, problem_id: UUID) -> Problem:
    problem = db.scalar(
        select(Problem).where(Problem.id == problem_id)
    )

    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found.",
        )

    return problem


def _check_slug(
    db: Session,
    slug: str,
    exclude_id: UUID | None = None,
) -> None:
    query = select(Problem.id).where(
        func.lower(Problem.slug) == slug.lower()
    )

    if exclude_id is not None:
        query = query.where(Problem.id != exclude_id)

    if db.scalar(query):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A problem with this slug already exists.",
        )


def _assign_enabled_languages(
    db: Session,
    problem_id: UUID,
) -> None:
    """
    Assign every globally enabled language to a newly created problem.
    Existing associations are preserved and duplicates are avoided.
    """

    languages = db.scalars(
        select(ProgrammingLanguage).where(
            ProgrammingLanguage.is_enabled.is_(True)
        )
    ).all()

    existing_ids = set(
        db.scalars(
            select(ProblemLanguage.language_id).where(
                ProblemLanguage.problem_id == problem_id
            )
        ).all()
    )

    for language in languages:
        if language.id not in existing_ids:
            db.add(
                ProblemLanguage(
                    problem_id=problem_id,
                    language_id=language.id,
                )
            )


def _paginate(query, db: Session, page: int, page_size: int):
    count_query = select(func.count()).select_from(
        query.order_by(None).subquery()
    )

    total = db.scalar(count_query) or 0

    items = db.scalars(
        query.offset((page - 1) * page_size).limit(page_size)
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


def list_public_problems(
    db: Session,
    page: int = 1,
    page_size: int = 20,
    difficulty=None,
    search: str | None = None,
):
    query = select(Problem).where(
        Problem.status == ProblemStatus.PUBLISHED,
        Problem.is_public.is_(True),
    )

    if difficulty is not None:
        query = query.where(Problem.difficulty == difficulty)

    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            or_(
                Problem.title.ilike(term),
                Problem.slug.ilike(term),
            )
        )

    query = query.order_by(
        Problem.created_at.desc(),
        Problem.id,
    )

    return _paginate(query, db, page, page_size)


def list_admin_problems(
    db: Session,
    page: int = 1,
    page_size: int = 20,
    difficulty=None,
    problem_status=None,
    search: str | None = None,
):
    query = select(Problem)

    if difficulty is not None:
        query = query.where(Problem.difficulty == difficulty)

    if problem_status is not None:
        query = query.where(Problem.status == problem_status)

    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            or_(
                Problem.title.ilike(term),
                Problem.slug.ilike(term),
            )
        )

    query = query.order_by(
        Problem.created_at.desc(),
        Problem.id,
    )

    return _paginate(query, db, page, page_size)


def get_public_problem_by_slug(
    db: Session,
    slug: str,
) -> Problem:
    problem = db.scalar(
        select(Problem).where(
            Problem.slug == slug,
            Problem.status == ProblemStatus.PUBLISHED,
            Problem.is_public.is_(True),
        )
    )

    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found.",
        )

    return problem


def get_admin_problem(
    db: Session,
    problem_id: UUID,
) -> Problem:
    return _get_problem_or_404(db, problem_id)


def create_problem(
    db: Session,
    data: ProblemCreate,
    author_id: UUID,
) -> Problem:
    _check_slug(db, data.slug)

    problem = Problem(
        **data.model_dump(),
        author_id=author_id,
    )

    try:
        db.add(problem)
        db.flush()

        _assign_enabled_languages(
            db=db,
            problem_id=problem.id,
        )

        db.commit()
        db.refresh(problem)

        return problem

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not create problem. Check for duplicate values.",
        )


def update_problem(
    db: Session,
    problem_id: UUID,
    data: ProblemUpdate,
) -> Problem:
    problem = _get_problem_or_404(db, problem_id)

    changes = data.model_dump(exclude_unset=True)

    for field in (
        "slug",
        "title",
        "statement",
        "difficulty",
        "time_limit_ms",
        "memory_limit_mb",
        "status",
        "is_public",
    ):
        if field in changes and changes[field] is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"{field} cannot be null.",
            )

    if "slug" in changes:
        _check_slug(
            db,
            changes["slug"],
            exclude_id=problem_id,
        )

    for field, value in changes.items():
        setattr(problem, field, value)

    problem.version += 1

    try:
        db.commit()
        db.refresh(problem)

        return problem

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not update problem. Check for duplicate values.",
        )


def archive_problem(
    db: Session,
    problem_id: UUID,
) -> Problem:
    problem = _get_problem_or_404(db, problem_id)

    problem.status = ProblemStatus.ARCHIVED
    problem.is_public = False
    problem.version += 1

    db.commit()
    db.refresh(problem)

    return problem
