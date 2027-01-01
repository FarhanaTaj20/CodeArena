from fastapi import APIRouter, Query

from app.core.dependencies import DatabaseSession
from app.models.problem import ProblemDifficulty
from app.schemas.problem import ProblemListResponse, ProblemResponse
from app.services.problem_service import (
    list_public_problems,
    get_public_problem_by_slug,
)


router = APIRouter(prefix="/problems", tags=["Problems"])


@router.get("", response_model=ProblemListResponse)
def get_problems(
    db: DatabaseSession,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    difficulty: ProblemDifficulty | None = Query(None),
    search: str | None = Query(None, max_length=200),
):
    return list_public_problems(
        db=db,
        page=page,
        page_size=page_size,
        difficulty=difficulty,
        search=search,
    )


@router.get("/{slug}", response_model=ProblemResponse)
def get_problem(
    slug: str,
    db: DatabaseSession,
):
    return get_public_problem_by_slug(db, slug)
