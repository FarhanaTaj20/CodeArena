
import hashlib
import re
import secrets

from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.auth_account import AuthAccount
from app.models.password_credential import PasswordCredential
from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.user_session import UserSession
from app.schemas.auth import StudentRegisterRequest
from app.security.passwords import (
    hash_password,
    verify_password,
    needs_rehash,
)
from app.security.tokens import (
    create_access_token,
    create_refresh_token,
    verify_refresh_token,
)


# ==========================================
# Refresh Token Hashing
# ==========================================

def _hash_refresh_token(refresh_token: str) -> str:
    return hashlib.sha256(
        refresh_token.encode("utf-8")
    ).hexdigest()


# ==========================================
# Google Username Generation
# ==========================================

def _generate_student_username(db: Session, email: str) -> str:
    """Generate a unique username for a new Google student."""

    local_part = email.split("@", 1)[0].lower()
    base = re.sub(r"[^a-z0-9_]", "", local_part)

    if len(base) < 3:
        base = "student"

    base = base[:20]

    for _ in range(10):
        username = f"{base}_{secrets.token_hex(4)}"

        existing = db.scalar(
            select(User.id).where(User.username == username)
        )

        if existing is None:
            return username

    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Unable to generate a unique username.",
    )


# ==========================================
# Password Session Creation
# ==========================================

def _create_password_session(
    db: Session,
    user: User,
    user_agent: str | None = None,
    ip_address: str | None = None,
) -> dict:
    """Create access and refresh tokens and persist refresh session."""

    now = datetime.now(timezone.utc)

    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)

    session = UserSession(
        user_id=user.id,
        refresh_token_hash=_hash_refresh_token(refresh_token),
        expires_at=now + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        ),
        user_agent=user_agent[:500] if user_agent else None,
        ip_address=ip_address,
    )

    user.last_login_at = now
    db.add(session)

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
    }


# ==========================================
# Student Registration
# ==========================================

def register_student(
    db: Session,
    data: StudentRegisterRequest,
    user_agent: str | None = None,
    ip_address: str | None = None,
) -> dict:
    """Register a student using username, email and password."""

    existing_user = db.scalar(
        select(User.id).where(
            or_(
                User.username == data.username,
                User.email == data.email,
            )
        )
    )

    if existing_user is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username or email is already registered.",
        )

    try:
        user = User(
            username=data.username,
            email=data.email,
            is_active=True,
            is_verified=False,
            is_admin=False,
        )

        db.add(user)
        db.flush()

        credential = PasswordCredential(
            user_id=user.id,
            password_hash=hash_password(data.password),
        )

        profile = UserProfile(
            user_id=user.id,
            display_name=data.username,
        )

        db.add_all([credential, profile])

        result = _create_password_session(
            db=db,
            user=user,
            user_agent=user_agent,
            ip_address=ip_address,
        )

        db.commit()
        db.refresh(user)

        result["user"] = user
        return result

    except HTTPException:
        db.rollback()
        raise

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username or email is already registered.",
        ) from exc

    except Exception:
        db.rollback()
        raise


# ==========================================
# Password Authentication
# ==========================================

def authenticate_password_user(
    db: Session,
    identifier: str,
    password: str,
    user_agent: str | None = None,
    ip_address: str | None = None,
) -> dict:
    """Authenticate an ADMIN or STUDENT using password credentials."""

    user = db.scalar(
        select(User).where(
            or_(
                User.username == identifier,
                User.email == identifier.lower(),
            )
        )
    )

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username/email or password.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is inactive.",
        )

    credential = db.scalar(
        select(PasswordCredential).where(
            PasswordCredential.user_id == user.id
        )
    )

    if credential is None or not verify_password(
        password,
        credential.password_hash,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username/email or password.",
        )

    try:
        if needs_rehash(credential.password_hash):
            credential.password_hash = hash_password(password)

        result = _create_password_session(
            db=db,
            user=user,
            user_agent=user_agent,
            ip_address=ip_address,
        )

        db.commit()
        db.refresh(user)

        result["user"] = user
        return result

    except Exception:
        db.rollback()
        raise


# ==========================================
# Google Student Authentication
# ==========================================

def authenticate_google_student(
    db: Session,
    claims: dict,
    user_agent: str | None = None,
    ip_address: str | None = None,
) -> dict:
    """
    Authenticate an existing Google student or create a new one.

    Google authentication is exclusively for STUDENT accounts.
    Existing password accounts are never automatically linked.
    """

    if not isinstance(claims, dict):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google identity.",
        )

    google_id = claims.get("sub")
    email = claims.get("email")
    email_verified = claims.get("email_verified")

    if (
        not isinstance(google_id, str)
        or not google_id.strip()
        or not isinstance(email, str)
        or not email.strip()
        or email_verified is not True
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google identity is incomplete or unverified.",
        )

    email = email.strip().lower()

    account = db.scalar(
        select(AuthAccount).where(
            AuthAccount.provider == "google",
            AuthAccount.provider_user_id == google_id,
        )
    )

    try:
        if account is not None:
            user = db.get(User, account.user_id)

            if user is None:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Google account is not associated with a valid user.",
                )

            if user.is_admin:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Google authentication is not available for administrators.",
                )

            if not user.is_active:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="This account is inactive.",
                )

            account.provider_email = email

        else:
            existing_user = db.scalar(
                select(User).where(User.email == email)
            )

            if existing_user is not None:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=(
                        "An account already exists with this email. "
                        "Use password login or the account-linking process."
                    ),
                )

            user = User(
                username=_generate_student_username(db, email),
                email=email,
                is_active=True,
                is_verified=True,
                is_admin=False,
            )

            db.add(user)
            db.flush()

            db.add(
                AuthAccount(
                    user_id=user.id,
                    provider="google",
                    provider_user_id=google_id,
                    provider_email=email,
                )
            )

            picture = claims.get("picture")

            if (
                not isinstance(picture, str)
                or not picture.startswith("https://")
            ):
                picture = None

            display_name = claims.get("name")

            if not isinstance(display_name, str):
                display_name = None

            db.add(
                UserProfile(
                    user_id=user.id,
                    display_name=display_name,
                    avatar_url=picture,
                )
            )

        now = datetime.now(timezone.utc)
        user.last_login_at = now

        access_token = create_access_token(user.id)
        refresh_token = create_refresh_token(user.id)

        session = UserSession(
            user_id=user.id,
            refresh_token_hash=_hash_refresh_token(refresh_token),
            expires_at=now + timedelta(
                days=settings.REFRESH_TOKEN_EXPIRE_DAYS
            ),
            user_agent=user_agent[:500] if user_agent else None,
            ip_address=ip_address,
        )

        db.add(session)
        db.commit()
        db.refresh(user)

        return {
            "user": user,
            "access_token": access_token,
            "refresh_token": refresh_token,
        }

    except HTTPException:
        db.rollback()
        raise

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Account creation or authentication conflicted with existing data.",
        ) from exc

    except Exception:
        db.rollback()
        raise


# ==========================================
# Refresh Token Rotation
# ==========================================

def refresh_user_session(
    db: Session,
    refresh_token: str,
    user_agent: str | None = None,
    ip_address: str | None = None,
) -> dict:
    """
    Rotate refresh tokens.

    Detect previously revoked token reuse and revoke
    the entire associated token family.
    """

    payload = verify_refresh_token(refresh_token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token.",
        )

    try:
        user_id = UUID(payload["sub"])
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token.",
        )

    token_hash = _hash_refresh_token(refresh_token)

    try:
        # Lock the existing session to prevent concurrent rotation.
        session = db.scalar(
            select(UserSession)
            .where(UserSession.refresh_token_hash == token_hash)
            .with_for_update()
        )

        if session is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh session not found.",
            )

        now = datetime.now(timezone.utc)

        # Detect refresh token reuse.
        if session.revoked_at is not None:

            family_sessions = db.scalars(
                select(UserSession)
                .where(
                    UserSession.token_family_id == session.token_family_id,
                    UserSession.revoked_at.is_(None),
                )
                .with_for_update()
            ).all()

            for family_session in family_sessions:
                family_session.revoked_at = now

            db.commit()

            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=(
                    "Refresh token reuse detected. "
                    "Please log in again."
                ),
            )

        if session.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh session.",
            )

        if session.expires_at <= now:
            session.revoked_at = now
            db.commit()

            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Refresh session expired. Please log in again.",
            )

        user = db.get(User, user_id)

        if user is None or not user.is_active:
            session.revoked_at = now
            db.commit()

            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User account is unavailable.",
            )

        new_access_token = create_access_token(user.id)
        new_refresh_token = create_refresh_token(user.id)

        new_session = UserSession(
            user_id=user.id,
            refresh_token_hash=_hash_refresh_token(new_refresh_token),
            token_family_id=session.token_family_id,
            expires_at=now + timedelta(
                days=settings.REFRESH_TOKEN_EXPIRE_DAYS
            ),
            user_agent=user_agent[:500] if user_agent else None,
            ip_address=ip_address,
        )

        # Revoke the old token and create the replacement.
        session.revoked_at = now
        session.last_used_at = now

        db.add(new_session)
        db.commit()

        return {
            "user": user,
            "access_token": new_access_token,
            "refresh_token": new_refresh_token,
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise


# ==========================================
# Logout / Session Revocation
# ==========================================

def revoke_user_session(
    db: Session,
    refresh_token: str | None,
) -> None:
    """Revoke the current refresh-token session."""

    if not refresh_token:
        return

    payload = verify_refresh_token(refresh_token)

    if payload is None:
        return

    token_hash = _hash_refresh_token(refresh_token)

    try:
        session = db.scalar(
            select(UserSession)
            .where(UserSession.refresh_token_hash == token_hash)
            .with_for_update()
        )

        if session is not None and session.revoked_at is None:
            session.revoked_at = datetime.now(timezone.utc)
            db.commit()

    except Exception:
        db.rollback()
        raise
