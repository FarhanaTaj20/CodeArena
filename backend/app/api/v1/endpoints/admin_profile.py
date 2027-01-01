from uuid import uuid4
from pathlib import Path
from io import BytesIO

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    Request,
    UploadFile,
    status,
)
from PIL import Image, ImageOps, UnidentifiedImageError

from app.api.v1.endpoints.auth import get_current_user
from app.core.dependencies import DatabaseSession
from app.models.user import User
from app.schemas.admin_profile import (
    AdminProfileResponse,
    AdminProfileUpdate,
    AdminPasswordChange,
)
from app.security.csrf import validate_csrf_token
from app.security.rbac import is_admin
from app.services.admin_profile_service import (
    get_admin_profile,
    update_admin_profile,
    update_admin_avatar,
    change_admin_password,
)


router = APIRouter(
    prefix="/admin/profile",
    tags=["Admin Profile"],
)

AVATAR_DIR = Path("media/avatars")
MAX_AVATAR_SIZE = 5 * 1024 * 1024
ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}


def require_admin(user: User) -> None:
    if not is_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )


@router.get(
    "/me",
    response_model=AdminProfileResponse,
)
def read_my_admin_profile(
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)

    return get_admin_profile(
        db=db,
        user=current_user,
    )


@router.patch(
    "/me",
    response_model=AdminProfileResponse,
)
def edit_my_admin_profile(
    payload: AdminProfileUpdate,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    return update_admin_profile(
        db=db,
        user=current_user,
        data=payload,
    )


@router.post(
    "/me/avatar",
    response_model=AdminProfileResponse,
)
def upload_admin_avatar(
    request: Request,
    db: DatabaseSession,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    contents = file.file.read(MAX_AVATAR_SIZE + 1)

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Empty image file.",
        )

    if len(contents) > MAX_AVATAR_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Avatar must not exceed 5 MB.",
        )

    try:
        image = Image.open(BytesIO(contents))
        image.verify()

        image = Image.open(BytesIO(contents))

        if image.format not in ALLOWED_FORMATS:
            raise HTTPException(
                status_code=400,
                detail="Only JPEG, PNG and WEBP images are allowed.",
            )

        if image.width > 4096 or image.height > 4096:
            raise HTTPException(
                status_code=400,
                detail="Image dimensions are too large.",
            )

        image = ImageOps.exif_transpose(image)
        image = image.convert("RGB")

    except HTTPException:
        raise

    except (
        UnidentifiedImageError,
        OSError,
        Image.DecompressionBombError,
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid or unsupported image file.",
        )

    AVATAR_DIR.mkdir(parents=True, exist_ok=True)

    filename = f"{uuid4().hex}.jpg"
    destination = AVATAR_DIR / filename

    image.save(
        destination,
        format="JPEG",
        quality=90,
        optimize=True,
    )

    try:
        result = update_admin_avatar(
            db=db,
            user=current_user,
            avatar_url=f"/media/avatars/{filename}",
        )

    except Exception:
        destination.unlink(missing_ok=True)
        raise

    old_avatar = result.get("avatar_url")

    # The previous URL is captured separately below in the next
    # version if old-file cleanup is required.
    return result


@router.patch(
    "/me/password",
    status_code=status.HTTP_200_OK,
)
def change_my_admin_password(
    payload: AdminPasswordChange,
    request: Request,
    db: DatabaseSession,
    current_user: User = Depends(get_current_user),
):
    require_admin(current_user)
    validate_csrf_token(request)

    change_admin_password(
        db=db,
        user=current_user,
        data=payload,
    )

    return {
        "message": (
            "Password changed successfully. "
            "Please log in again on all devices."
        )
    }
