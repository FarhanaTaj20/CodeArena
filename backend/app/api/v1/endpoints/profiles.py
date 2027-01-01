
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
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.api.v1.endpoints.auth import get_current_user
from app.models.user import User
from app.schemas.user import (
    UserProfileUpdate,
    UserProfileResponse,
)
from app.services.profile_service import (
    get_or_create_profile,
    update_profile,
)
from app.security.csrf import validate_csrf_token


router = APIRouter(
    prefix="/profiles",
    tags=["Student Profiles"],
)

AVATAR_DIR = Path("media/avatars")
MAX_AVATAR_SIZE = 5 * 1024 * 1024

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}


def require_student(user: User):
    if user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Student access required.",
        )


@router.get("/me", response_model=UserProfileResponse)
def read_my_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_student(current_user)
    return get_or_create_profile(db, current_user)


@router.patch("/me", response_model=UserProfileResponse)
def update_my_profile(
    payload: UserProfileUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_student(current_user)
    validate_csrf_token(request)

    return update_profile(db, current_user, payload)


@router.post("/me/avatar", response_model=UserProfileResponse)
def upload_my_avatar(
    request: Request,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_student(current_user)
    validate_csrf_token(request)

    contents = file.file.read(MAX_AVATAR_SIZE + 1)

    if not contents:
        raise HTTPException(400, "Empty image file.")

    if len(contents) > MAX_AVATAR_SIZE:
        raise HTTPException(413, "Avatar must not exceed 5 MB.")

    try:
        image = Image.open(BytesIO(contents))
        image.verify()

        image = Image.open(BytesIO(contents))

        if image.format not in ALLOWED_FORMATS:
            raise HTTPException(
                400,
                "Only JPEG, PNG and WEBP images are allowed.",
            )

        if image.width > 4096 or image.height > 4096:
            raise HTTPException(
                400,
                "Image dimensions are too large.",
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
            400,
            "Invalid or unsupported image file.",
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

    profile = get_or_create_profile(db, current_user)
    old_avatar = profile.avatar_url

    profile.avatar_url = f"/media/avatars/{filename}"

    db.commit()
    db.refresh(profile)

    if old_avatar and old_avatar.startswith("/media/avatars/"):
        old_path = Path(old_avatar.lstrip("/"))

        if old_path.parent == Path("media/avatars"):
            old_path.unlink(missing_ok=True)

    return profile
