from fastapi import APIRouter, Query

from app.core.dependencies import DatabaseSession
from app.services.language_service import list_public_languages
from app.schemas.language import ProgrammingLanguageListResponse


router = APIRouter(prefix="/languages", tags=["Programming Languages"])


@router.get("", response_model=ProgrammingLanguageListResponse)
def get_languages(
    db: DatabaseSession,
    page: int = Query(1, ge=1),
    page_size: int = Query(100, ge=1, le=100),
    search: str | None = Query(None, max_length=100),
):
    return list_public_languages(
        db=db,
        page=page,
        page_size=page_size,
        search=search,
    )
