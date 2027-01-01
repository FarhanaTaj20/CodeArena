from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.programming_language import ProgrammingLanguage
from app.schemas.language import (
    ProgrammingLanguageCreate,
    ProgrammingLanguageUpdate,
)
from app.utils.pagination import PaginationParams


def _language_conflict(
    db: Session,
    name: str,
    slug: str,
    exclude_id: UUID | None = None,
) -> bool:
    statement = select(ProgrammingLanguage.id).where(
        or_(
            func.lower(ProgrammingLanguage.name) == name.lower(),
            func.lower(ProgrammingLanguage.slug) == slug.lower(),
        )
    )

    if exclude_id is not None:
        statement = statement.where(
            ProgrammingLanguage.id != exclude_id
        )

    return db.scalar(statement) is not None


def _pagination_response(
    items: list,
    page: int,
    page_size: int,
    total: int,
) -> dict:
    total_pages = (total + page_size - 1) // page_size

    return {
        "items": items,
        "page": page,
        "page_size": page_size,
        "total": total,
        "total_pages": total_pages,
        "has_next": page < total_pages,
        "has_previous": page > 1,
    }


def list_public_languages(
    db: Session,
    page: int = 1,
    page_size: int = 100,
    search: str | None = None,
) -> dict:
    statement = select(ProgrammingLanguage).where(
        ProgrammingLanguage.is_enabled.is_(True)
    )

    if search:
        term = f"%{search.strip().lower()}%"
        statement = statement.where(
            or_(
                func.lower(ProgrammingLanguage.name).like(term),
                func.lower(ProgrammingLanguage.slug).like(term),
            )
        )

    total = db.scalar(
        select(func.count()).select_from(
            statement.order_by(None).subquery()
        )
    ) or 0

    items = list(
        db.scalars(
            statement
            .order_by(
                ProgrammingLanguage.execution_order.asc(),
                ProgrammingLanguage.name.asc(),
            )
            .offset((page - 1) * page_size)
            .limit(page_size)
        ).all()
    )

    return _pagination_response(items, page, page_size, total)


def list_admin_languages(
    db: Session,
    page: int = 1,
    page_size: int = 20,
    search: str | None = None,
    is_enabled: bool | None = None,
) -> dict:
    statement = select(ProgrammingLanguage)

    if search:
        term = f"%{search.strip().lower()}%"
        statement = statement.where(
            or_(
                func.lower(ProgrammingLanguage.name).like(term),
                func.lower(ProgrammingLanguage.slug).like(term),
                func.lower(ProgrammingLanguage.version).like(term),
            )
        )

    if is_enabled is not None:
        statement = statement.where(
            ProgrammingLanguage.is_enabled.is_(is_enabled)
        )

    total = db.scalar(
        select(func.count()).select_from(
            statement.order_by(None).subquery()
        )
    ) or 0

    items = list(
        db.scalars(
            statement
            .order_by(
                ProgrammingLanguage.execution_order.asc(),
                ProgrammingLanguage.name.asc(),
            )
            .offset((page - 1) * page_size)
            .limit(page_size)
        ).all()
    )

    return _pagination_response(items, page, page_size, total)


def create_language(
    db: Session,
    data: ProgrammingLanguageCreate,
) -> ProgrammingLanguage:
    if _language_conflict(db, data.name, data.slug):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A language with this name or slug already exists.",
        )

    language = ProgrammingLanguage(**data.model_dump())

    try:
        db.add(language)
        db.commit()
        db.refresh(language)
        return language

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A language with this name or slug already exists.",
        ) from exc

    except Exception:
        db.rollback()
        raise


def update_language(
    db: Session,
    language_id: UUID,
    data: ProgrammingLanguageUpdate,
) -> ProgrammingLanguage:
    language = db.get(ProgrammingLanguage, language_id)

    if language is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Programming language not found.",
        )

    updates = data.model_dump(exclude_unset=True)

    for field, value in updates.items():
        if value is None and field not in (
            "compiler_command",
            "execution_command",
        ):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"{field} cannot be null.",
            )

    name = updates.get("name", language.name)
    slug = updates.get("slug", language.slug)

    if _language_conflict(
        db,
        name,
        slug,
        exclude_id=language.id,
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Another language already uses this name or slug.",
        )

    try:
        for field, value in updates.items():
            setattr(language, field, value)

        db.commit()
        db.refresh(language)
        return language

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Language update conflicts with an existing record.",
        ) from exc

    except Exception:
        db.rollback()
        raise


def disable_language(
    db: Session,
    language_id: UUID,
) -> ProgrammingLanguage:
    language = db.get(ProgrammingLanguage, language_id)

    if language is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Programming language not found.",
        )

    if not language.is_enabled:
        return language

    try:
        language.is_enabled = False
        db.commit()
        db.refresh(language)
        return language

    except Exception:
        db.rollback()
        raise
