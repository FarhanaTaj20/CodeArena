
import secrets
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Response,
    status,
)
from fastapi.responses import JSONResponse, RedirectResponse

from app.core.config import settings
from app.core.dependencies import DatabaseSession
from app.db.redis import redis_client
from app.models.user import User

from app.schemas.auth import (
    AuthResponse,
    AuthenticatedUserResponse,
    LoginRequest,
    StudentRegisterRequest,
)

from app.security.cookies import (
    set_access_token_cookie,
    set_refresh_token_cookie,
    set_csrf_cookie,
    clear_authentication_cookies,
)

from app.security.csrf import validate_csrf_token

from app.security.oauth import (
    generate_google_oauth_request,
    build_google_authorization_url,
    consume_google_oauth_state,
    exchange_google_authorization_code,
    verify_google_id_token,
)

from app.security.rbac import get_user_role
from app.security.tokens import verify_access_token

from app.services.auth_service import (
    authenticate_google_student,
    register_student,
    authenticate_password_user,
    refresh_user_session,
    revoke_user_session,
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


OAUTH_STATE_COOKIE_NAME = "codearena_oauth_state"
OAUTH_CALLBACK_COOKIE_PATH = "/api/v1/auth/google/callback"


# ==========================================
# OAuth Cookie Helpers
# ==========================================

def _clear_oauth_state_cookie(response: Response) -> None:
    response.delete_cookie(
        key=OAUTH_STATE_COOKIE_NAME,
        path=OAUTH_CALLBACK_COOKIE_PATH,
        domain=settings.COOKIE_DOMAIN,
        secure=settings.COOKIE_SECURE,
        httponly=True,
        samesite=settings.COOKIE_SAMESITE,
    )


def _frontend_redirect(success: bool) -> RedirectResponse:
    frontend_url = settings.FRONTEND_URL.rstrip("/")

    destination = (
        f"{frontend_url}/auth/callback?success=true"
        if success
        else f"{frontend_url}/auth/callback?success=false"
    )

    return RedirectResponse(
        url=destination,
        status_code=status.HTTP_302_FOUND,
    )


# ==========================================
# Authentication Response Helpers
# ==========================================

def _build_auth_response(user: User) -> AuthResponse:
    profile = (
        getattr(user, "profile", None)
        or getattr(user, "user_profile", None)
    )

    authenticated_user = AuthenticatedUserResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        is_verified=user.is_verified,
        role=get_user_role(user),
        display_name=(
            getattr(profile, "display_name", None)
            if profile else None
        ),
        avatar_url=(
            getattr(profile, "avatar_url", None)
            if profile else None
        ),
    )

    return AuthResponse(
        message="Authentication successful.",
        user=authenticated_user,
    )


def _set_authentication_cookies(
    response: Response,
    authentication: dict,
) -> None:
    set_access_token_cookie(
        response,
        authentication["access_token"],
    )

    set_refresh_token_cookie(
        response,
        authentication["refresh_token"],
    )

    set_csrf_cookie(response)


# ==========================================
# Student Registration
# ==========================================

@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    payload: StudentRegisterRequest,
    request: Request,
    db: DatabaseSession,
):
    client_host = (
        request.client.host if request.client else None
    )

    user_agent = request.headers.get("user-agent")

    # Pass the complete Pydantic request object.
    authentication = register_student(
        db=db,
        data=payload,
        user_agent=user_agent,
        ip_address=client_host,
    )

    response = JSONResponse(
        status_code=status.HTTP_201_CREATED,
        content=_build_auth_response(
            authentication["user"]
        ).model_dump(mode="json"),
    )

    _set_authentication_cookies(
        response,
        authentication,
    )

    return response


# ==========================================
# Password Login
# ==========================================

@router.post(
    "/login",
    response_model=AuthResponse,
)
def login(
    payload: LoginRequest,
    request: Request,
    db: DatabaseSession,
):
    client_host = (
        request.client.host if request.client else None
    )

    user_agent = request.headers.get("user-agent")

    try:
        authentication = authenticate_password_user(
            db=db,
            identifier=payload.identifier,
            password=payload.password,
            user_agent=user_agent,
            ip_address=client_host,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
        ) from exc

    response = JSONResponse(
        status_code=status.HTTP_200_OK,
        content=_build_auth_response(
            authentication["user"]
        ).model_dump(mode="json"),
    )

    _set_authentication_cookies(
        response,
        authentication,
    )

    return response


# ==========================================
# Google OAuth Login
# ==========================================

@router.get("/google")
def google_login():
    state, nonce = generate_google_oauth_request(
        redis_client
    )

    authorization_url = build_google_authorization_url(
        state,
        nonce,
    )

    response = RedirectResponse(
        url=authorization_url,
        status_code=status.HTTP_302_FOUND,
    )

    response.set_cookie(
        key=OAUTH_STATE_COOKIE_NAME,
        value=state,
        max_age=600,
        path=OAUTH_CALLBACK_COOKIE_PATH,
        domain=settings.COOKIE_DOMAIN,
        secure=settings.COOKIE_SECURE,
        httponly=True,
        samesite=settings.COOKIE_SAMESITE,
    )

    return response


# ==========================================
# Google OAuth Callback
# ==========================================

@router.get("/google/callback")
async def google_callback(
    request: Request,
    db: DatabaseSession,
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
):
    if error or not code or not state:
        response = _frontend_redirect(False)
        _clear_oauth_state_cookie(response)
        return response

    cookie_state = request.cookies.get(
        OAUTH_STATE_COOKIE_NAME
    )

    if (
        not cookie_state
        or not secrets.compare_digest(
            cookie_state,
            state,
        )
    ):
        response = _frontend_redirect(False)
        _clear_oauth_state_cookie(response)
        return response

    try:
        # Retrieve the nonce associated with the OAuth state.
        expected_nonce = consume_google_oauth_state(
            redis_client,
            state,
        )

        # Exchange Google's authorization code.
        token_response = await exchange_google_authorization_code(
            code=code,
        )

        # Verify the Google identity and OIDC nonce.
        google_user = verify_google_id_token(
            token_response["id_token"],
            expected_nonce,
        )

        client_host = (
            request.client.host if request.client else None
        )

        user_agent = request.headers.get("user-agent")

        # Google authentication is exclusively for students.
        authentication = authenticate_google_student(
            db=db,
            claims=google_user,
            user_agent=user_agent,
            ip_address=client_host,
        )

        response = _frontend_redirect(True)

        _set_authentication_cookies(
            response,
            authentication,
        )

        _clear_oauth_state_cookie(response)

        return response

    except Exception:
        db.rollback()

        response = _frontend_redirect(False)

        _clear_oauth_state_cookie(response)

        return response


# ==========================================
# Current User Authentication
# ==========================================

def get_current_user(
    request: Request,
    db: DatabaseSession,
) -> User:
    access_token = request.cookies.get(
        settings.ACCESS_TOKEN_COOKIE_NAME
    )

    if not access_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )

    payload = verify_access_token(access_token)

    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token.",
        )

    try:
        user_id = UUID(payload["sub"])

    except (KeyError, ValueError, TypeError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid access token.",
        ) from exc

    user = db.get(User, user_id)

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account is unavailable.",
        )

    return user


# ==========================================
# Refresh Authentication Session
# ==========================================

@router.post(
    "/refresh",
    response_model=AuthResponse,
)
def refresh(
    request: Request,
    db: DatabaseSession,
):
    validate_csrf_token(request)

    refresh_token = request.cookies.get(
        settings.REFRESH_TOKEN_COOKIE_NAME
    )

    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token is missing.",
        )

    client_host = (
        request.client.host if request.client else None
    )

    user_agent = request.headers.get("user-agent")

    authentication = refresh_user_session(
        db=db,
        refresh_token=refresh_token,
        user_agent=user_agent,
        ip_address=client_host,
    )

    response = JSONResponse(
        status_code=status.HTTP_200_OK,
        content=_build_auth_response(
            authentication["user"]
        ).model_dump(mode="json"),
    )

    _set_authentication_cookies(
        response,
        authentication,
    )

    return response


# ==========================================
# Logout
# ==========================================

@router.post("/logout")
def logout(
    request: Request,
    db: DatabaseSession,
):
    validate_csrf_token(request)

    refresh_token = request.cookies.get(
        settings.REFRESH_TOKEN_COOKIE_NAME
    )

    if refresh_token:
        revoke_user_session(
            db=db,
            refresh_token=refresh_token,
        )

    response = JSONResponse(
        status_code=status.HTTP_200_OK,
        content={
            "message": "Logged out successfully."
        },
    )

    clear_authentication_cookies(response)

    return response


# ==========================================
# Get Current Authenticated User
# ==========================================

@router.get(
    "/me",
    response_model=AuthResponse,
)
def get_me(
    user: User = Depends(get_current_user),
):
    return _build_auth_response(user)
