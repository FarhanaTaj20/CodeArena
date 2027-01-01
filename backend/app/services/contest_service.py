from datetime import datetime, timezone
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.contest import Contest, ContestStatus, ContestType
from app.models.contest_registration import (
    ContestRegistration,
    ContestRegistrationStatus,
)
from app.models.user import User


def _not_found():
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Contest not found.",
    )


def create_contest(db: Session, data, actor: User) -> Contest:
    existing = db.scalar(
        select(Contest.id).where(Contest.slug == data.slug)
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A contest with this slug already exists.",
        )

    contest = Contest(
        **data.model_dump(),
        created_by=actor.id,
    )

    db.add(contest)

    try:
        db.commit()
        db.refresh(contest)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Contest conflicts with an existing record or database constraint.",
        )

    return contest


def get_contest_by_id(db: Session, contest_id: UUID) -> Contest:
    contest = db.get(Contest, contest_id)
    if contest is None:
        _not_found()
    return contest


def get_public_contest_by_slug(db: Session, slug: str) -> Contest:
    contest = db.scalar(
        select(Contest).where(
            Contest.slug == slug,
            Contest.is_public.is_(True),
            Contest.status != ContestStatus.DRAFT,
        )
    )
    if contest is None:
        _not_found()
    return contest


def list_contests(
    db: Session,
    page: int = 1,
    page_size: int = 20,
    search: str | None = None,
    contest_status: ContestStatus | None = None,
    contest_type: ContestType | None = None,
    is_public: bool | None = None,
    public_only: bool = False,
):
    query = select(Contest)

    if public_only:
        query = query.where(
            Contest.is_public.is_(True),
            Contest.status != ContestStatus.DRAFT,
        )
    elif is_public is not None:
        query = query.where(Contest.is_public.is_(is_public))

    if contest_status is not None:
        query = query.where(Contest.status == contest_status)

    if contest_type is not None:
        query = query.where(Contest.contest_type == contest_type)

    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            or_(
                Contest.title.ilike(term),
                Contest.slug.ilike(term),
                Contest.description.ilike(term),
            )
        )

    total_query = select(func.count()).select_from(
        query.order_by(None).subquery()
    )
    total = db.scalar(total_query) or 0

    items = db.scalars(
        query.order_by(Contest.start_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
    }


def update_contest(
    db: Session,
    contest_id: UUID,
    data,
) -> Contest:
    contest = get_contest_by_id(db, contest_id)

    if contest.status in (
        ContestStatus.COMPLETED,
        ContestStatus.CANCELLED,
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Completed or cancelled contests cannot be edited.",
        )

    changes = data.model_dump(exclude_unset=True)

    if "slug" in changes and changes["slug"] != contest.slug:
        duplicate = db.scalar(
            select(Contest.id).where(
                Contest.slug == changes["slug"],
                Contest.id != contest_id,
            )
        )
        if duplicate:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A contest with this slug already exists.",
            )

    for field, value in changes.items():
        setattr(contest, field, value)

    try:
        db.commit()
        db.refresh(contest)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="The contest update violates a database constraint.",
        )

    return contest


def register_for_contest(
    db: Session,
    contest_id: UUID,
    user: User,
) -> ContestRegistration:
    # Lock the contest row so simultaneous registrations cannot
    # exceed the participant limit.
    contest = db.scalar(
        select(Contest)
        .where(Contest.id == contest_id)
        .with_for_update()
    )

    if contest is None:
        _not_found()

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive.",
        )

    if not contest.is_public:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contest not found.",
        )

    if contest.status != ContestStatus.SCHEDULED:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Registration is only available for scheduled contests.",
        )

    now = datetime.now(timezone.utc)

    if now >= contest.start_at:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Contest registration has closed.",
        )

    if (
        contest.registration_opens_at is not None
        and now < contest.registration_opens_at
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Contest registration has not opened yet.",
        )

    if (
        contest.registration_closes_at is not None
        and now >= contest.registration_closes_at
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Contest registration has closed.",
        )

    registration = db.scalar(
        select(ContestRegistration).where(
            ContestRegistration.contest_id == contest_id,
            ContestRegistration.user_id == user.id,
        )
    )

    if registration is not None:
        if registration.status == ContestRegistrationStatus.REGISTERED:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You are already registered for this contest.",
            )

        if registration.status == ContestRegistrationStatus.DISQUALIFIED:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot register for this contest.",
            )

    if contest.max_participants is not None:
        registered_count = db.scalar(
            select(func.count(ContestRegistration.id)).where(
                ContestRegistration.contest_id == contest_id,
                ContestRegistration.status
                == ContestRegistrationStatus.REGISTERED,
            )
        ) or 0

        if registered_count >= contest.max_participants:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Contest participant limit has been reached.",
            )

    if registration is None:
        registration = ContestRegistration(
            contest_id=contest_id,
            user_id=user.id,
            status=ContestRegistrationStatus.REGISTERED,
        )
        db.add(registration)
    else:
        registration.status = ContestRegistrationStatus.REGISTERED
        registration.checked_in_at = None
        registration.registered_at = now

    try:
        db.commit()
        db.refresh(registration)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Registration could not be completed.",
        )

    return registration


def cancel_contest_registration(
    db: Session,
    contest_id: UUID,
    user: User,
) -> ContestRegistration:
    contest = get_contest_by_id(db, contest_id)

    if contest.status != ContestStatus.SCHEDULED:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Registration cannot be cancelled now.",
        )

    now = datetime.now(timezone.utc)
    if now >= contest.start_at:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Registration cancellation is closed.",
        )

    registration = db.scalar(
        select(ContestRegistration).where(
            ContestRegistration.contest_id == contest_id,
            ContestRegistration.user_id == user.id,
        )
    )

    if (
        registration is None
        or registration.status != ContestRegistrationStatus.REGISTERED
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active contest registration not found.",
        )

    registration.status = ContestRegistrationStatus.CANCELLED

    db.commit()
    db.refresh(registration)
    return registration


def list_contest_registrations(
    db: Session,
    contest_id: UUID,
    page: int = 1,
    page_size: int = 50,
    registration_status: ContestRegistrationStatus | None = None,
):
    get_contest_by_id(db, contest_id)

    query = select(ContestRegistration).where(
        ContestRegistration.contest_id == contest_id
    )

    if registration_status is not None:
        query = query.where(
            ContestRegistration.status == registration_status
        )

    total = db.scalar(
        select(func.count()).select_from(
            query.order_by(None).subquery()
        )
    ) or 0

    items = db.scalars(
        query.order_by(ContestRegistration.registered_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
    }