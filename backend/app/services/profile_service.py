from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user_profile import UserProfile
from app.models.user import User
from app.schemas.user import UserProfileUpdate


def get_or_create_profile(
    db: Session,
    user: User,
) -> UserProfile:
    profile = db.scalar(
        select(UserProfile).where(
            UserProfile.user_id == user.id
        )
    )

    if profile is None:
        profile = UserProfile(
            user_id=user.id,
            display_name=user.username,
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return profile


def update_profile(
    db: Session,
    user: User,
    data: UserProfileUpdate,
) -> UserProfile:
    profile = get_or_create_profile(db, user)

    updates = data.model_dump(
        exclude_unset=True,
        mode="json",
    )

    for field, value in updates.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)

    return profile