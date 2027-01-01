from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.password_credential import PasswordCredential
from app.models.user_session import UserSession

from app.schemas.admin_profile import (
    AdminProfileUpdate,
    AdminPasswordChange,
)

from app.security.passwords import (
    hash_password,
    verify_password,
)

from app.services.profile_service import get_or_create_profile


def _build_admin_profile(user: User, profile: UserProfile) -> dict:
    return {
        "user_id": user.id,
        "username": user.username,
        "email": user.email,
        "display_name": profile.display_name,
        "bio": profile.bio,
        "avatar_url": profile.avatar_url,
        "github_url": profile.github_url,
        "linkedin_url": profile.linkedin_url,
        "website_url": profile.website_url,
        "is_active": user.is_active,
        "is_verified": user.is_verified,
        "created_at": user.created_at,
        "updated_at": user.updated_at,
        "last_login_at": user.last_login_at,
    }


def get_admin_profile(
    db: Session,
    user: User,
) -> dict:
    profile = get_or_create_profile(db, user)
    return _build_admin_profile(user, profile)


def update_admin_profile(
    db: Session,
    user: User,
    data: AdminProfileUpdate,
) -> dict:
    profile = get_or_create_profile(db, user)

    updates = data.model_dump(
        exclude_unset=True,
        mode="json",
    )

    username = updates.get("username")
    email = updates.get("email")

    if username is not None:
        existing = db.scalar(
            select(User.id).where(
                User.username == username,
                User.id != user.id,
            )
        )

        if existing is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Username is already registered.",
            )

    if email is not None:
        existing = db.scalar(
            select(User.id).where(
                User.email == email,
                User.id != user.id,
            )
        )

        if existing is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already registered.",
            )

    try:
        for field in ("username", "email"):
            if field in updates:
                setattr(user, field, updates.pop(field))

        for field, value in updates.items():
            setattr(profile, field, value)

        db.commit()
        db.refresh(user)
        db.refresh(profile)

        return _build_admin_profile(user, profile)

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username or email is already registered.",
        ) from exc

    except Exception:
        db.rollback()
        raise


def update_admin_avatar(
    db: Session,
    user: User,
    avatar_url: str,
) -> dict:
    profile = get_or_create_profile(db, user)

    profile.avatar_url = avatar_url

    try:
        db.commit()
        db.refresh(user)
        db.refresh(profile)

        return _build_admin_profile(user, profile)

    except Exception:
        db.rollback()
        raise


def change_admin_password(
    db: Session,
    user: User,
    data: AdminPasswordChange,
) -> None:
    credential = db.scalar(
        select(PasswordCredential)
        .where(PasswordCredential.user_id == user.id)
        .with_for_update()
    )

    if credential is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password authentication is not configured for this account.",
        )

    if not verify_password(
        data.current_password,
        credential.password_hash,
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )

    if verify_password(
        data.new_password,
        credential.password_hash,
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from the current password.",
        )

    try:
        now = datetime.now(timezone.utc)

        credential.password_hash = hash_password(
            data.new_password
        )
        credential.password_changed_at = now
        credential.must_change_password = False

        sessions = db.scalars(
            select(UserSession).where(
                UserSession.user_id == user.id,
                UserSession.revoked_at.is_(None),
            ).with_for_update()
        ).all()

        for session in sessions:
            session.revoked_at = now

        db.commit()

    except Exception:
        db.rollback()
        raise
