
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.admin_audit_log import AdminAuditAction, AdminAuditLog
from app.models.password_credential import PasswordCredential
from app.models.user import User
from app.models.user_profile import UserProfile
from app.schemas.admin import (
    AdminStudentCreate,
    AdminStudentUpdate,
)
from app.security.passwords import hash_password


def _write_audit_log(
    db: Session,
    actor: User,
    action: AdminAuditAction,
    resource_id: UUID,
    description: str,
    ip_address: str | None = None,
    details: dict | None = None,
) -> None:
    db.add(
        AdminAuditLog(
            actor_id=actor.id,
            action=action,
            resource_type="student",
            resource_id=resource_id,
            description=description,
            ip_address=ip_address,
            details=details,
        )
    )


def list_students(
    db: Session,
    page: int = 1,
    page_size: int = 20,
    search: str | None = None,
    is_active: bool | None = None,
    is_verified: bool | None = None,
) -> dict:
    statement = (
        select(User, UserProfile.display_name, UserProfile.avatar_url)
        .outerjoin(UserProfile, UserProfile.user_id == User.id)
        .where(User.is_admin.is_(False))
    )

    if search:
        term = f"%{search.strip().lower()}%"
        statement = statement.where(
            or_(
                func.lower(User.username).like(term),
                func.lower(User.email).like(term),
                func.lower(func.coalesce(UserProfile.display_name, "")).like(term),
            )
        )

    if is_active is not None:
        statement = statement.where(User.is_active.is_(is_active))

    if is_verified is not None:
        statement = statement.where(User.is_verified.is_(is_verified))

    count_statement = select(func.count()).select_from(
        statement.order_by(None).subquery()
    )
    total = db.scalar(count_statement) or 0

    rows = db.execute(
        statement
        .order_by(User.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    items = [
        {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "is_active": user.is_active,
            "is_verified": user.is_verified,
            "created_at": user.created_at,
            "last_login_at": user.last_login_at,
            "display_name": display_name,
            "avatar_url": avatar_url,
        }
        for user, display_name, avatar_url in rows
    ]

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


def create_student(
    db: Session,
    actor: User,
    data: AdminStudentCreate,
    ip_address: str | None = None,
) -> User:
    username = data.username.strip()
    email = str(data.email).strip().lower()

    existing = db.scalar(
        select(User.id).where(
            or_(
                func.lower(User.username) == username.lower(),
                func.lower(User.email) == email,
            )
        )
    )

    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username or email is already registered.",
        )

    try:
        user = User(
            username=username,
            email=email,
            is_active=True,
            is_verified=False,
            is_admin=False,
        )
        db.add(user)
        db.flush()

        profile = UserProfile(
            user_id=user.id,
            display_name=username,
        )
        credential = PasswordCredential(
            user_id=user.id,
            password_hash=hash_password(data.password),
        )

        db.add_all([profile, credential])

        _write_audit_log(
            db=db,
            actor=actor,
            action=AdminAuditAction.CREATE,
            resource_id=user.id,
            description=f"Created student account: {username}",
            ip_address=ip_address,
            details={"username": username, "email": email},
        )

        db.commit()
        db.refresh(user)
        return user

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username or email is already registered.",
        ) from exc
    except Exception:
        db.rollback()
        raise


def update_student(
    db: Session,
    actor: User,
    student_id: UUID,
    data: AdminStudentUpdate,
    ip_address: str | None = None,
) -> User:
    student = db.scalar(
        select(User).where(
            User.id == student_id,
            User.is_admin.is_(False),
        )
    )

    if student is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    updates = data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No student fields were provided.",
        )

    if "username" in updates and updates["username"] is not None:
        updates["username"] = updates["username"].strip()

    if "email" in updates and updates["email"] is not None:
        updates["email"] = str(updates["email"]).strip().lower()

    for field, value in updates.items():
        if value is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"{field} cannot be null.",
            )

        duplicate = db.scalar(
            select(User.id).where(
                getattr(User, field) == value,
                User.id != student.id,
            )
        )

        if duplicate is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Another account already uses this {field}.",
            )

    try:
        old_values = {
            field: getattr(student, field)
            for field in updates
        }

        for field, value in updates.items():
            setattr(student, field, value)

        _write_audit_log(
            db=db,
            actor=actor,
            action=AdminAuditAction.UPDATE,
            resource_id=student.id,
            description=f"Updated student account: {student.username}",
            ip_address=ip_address,
            details={
                "before": old_values,
                "after": updates,
            },
        )

        db.commit()
        db.refresh(student)
        return student

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Student update conflicts with an existing account.",
        ) from exc
    except Exception:
        db.rollback()
        raise


def update_student_status(
    db: Session,
    actor: User,
    student_id: UUID,
    is_active: bool,
    ip_address: str | None = None,
) -> User:
    student = db.scalar(
        select(User).where(
            User.id == student_id,
            User.is_admin.is_(False),
        )
    )

    if student is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    if student.is_active == is_active:
        return student

    student.is_active = is_active

    action = (
        AdminAuditAction.RESTORE
        if is_active
        else AdminAuditAction.SUSPEND
    )

    description = (
        f"Reactivated student account: {student.username}"
        if is_active
        else f"Deactivated student account: {student.username}"
    )

    _write_audit_log(
        db=db,
        actor=actor,
        action=action,
        resource_id=student.id,
        description=description,
        ip_address=ip_address,
        details={"is_active": is_active},
    )

    db.commit()
    db.refresh(student)
    return student


def update_student_verification(
    db: Session,
    actor: User,
    student_id: UUID,
    is_verified: bool,
    ip_address: str | None = None,
) -> User:
    student = db.scalar(
        select(User).where(
            User.id == student_id,
            User.is_admin.is_(False),
        )
    )

    if student is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found.",
        )

    if student.is_verified == is_verified:
        return student

    student.is_verified = is_verified

    _write_audit_log(
        db=db,
        actor=actor,
        action=AdminAuditAction.UPDATE,
        resource_id=student.id,
        description=(
            f"Changed verification status for: {student.username}"
        ),
        ip_address=ip_address,
        details={"is_verified": is_verified},
    )

    db.commit()
    db.refresh(student)
    return student
