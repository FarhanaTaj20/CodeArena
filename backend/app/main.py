
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.openapi.docs import get_swagger_ui_html

from app.core.config import settings
from app.core.lifespan import lifespan
from app.core.exceptions import register_exception_handlers
from app.api.v1.router import api_router


MEDIA_DIR = Path("media")
MEDIA_DIR.mkdir(parents=True, exist_ok=True)


app = FastAPI(
    title=f"{settings.APP_NAME} API",
    description="CodeArena - Code. Compete. Grow.",
    version="1.0.0",
    debug=settings.DEBUG,
    lifespan=lifespan,
    docs_url=None,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS",
    ],
    allow_headers=[
        "Content-Type",
        "Authorization",
        "X-CSRF-Token",
    ],
)


register_exception_handlers(app)


app.mount(
    "/media",
    StaticFiles(directory=str(MEDIA_DIR)),
    name="media",
)


@app.get("/")
async def root():
    return {
        "message": "Welcome to CodeArena API",
        "status": "running",
    }


app.include_router(
    api_router,
    prefix="/api/v1",
)


@app.get("/docs", include_in_schema=False)
async def custom_swagger_ui():

    swagger_response = get_swagger_ui_html(
        openapi_url=app.openapi_url,
        title=f"{app.title} - Swagger UI",
    )

    html = swagger_response.body.decode("utf-8")

    csrf_interceptor = """
    requestInterceptor: function(request) {

        const safeMethods = [
            "GET",
            "HEAD",
            "OPTIONS",
            "TRACE"
        ];

        const method = (request.method || "GET").toUpperCase();

        if (!safeMethods.includes(method)) {

            const cookieName = "codearena_csrf=";
            const cookies = document.cookie.split(";");

            let csrfToken = null;

            for (const cookie of cookies) {
                const trimmedCookie = cookie.trim();

                if (trimmedCookie.startsWith(cookieName)) {
                    csrfToken = decodeURIComponent(
                        trimmedCookie.substring(cookieName.length)
                    );
                    break;
                }
            }

            if (csrfToken) {
                request.headers = request.headers || {};
                request.headers["X-CSRF-Token"] = csrfToken;
            }
        }

        return request;
    },
    """

    marker = "SwaggerUIBundle({"

    if marker not in html:
        raise HTTPException(
            status_code=500,
            detail="Unable to configure Swagger CSRF interceptor.",
        )

    html = html.replace(
        marker,
        marker + "\n" + csrf_interceptor,
        1,
    )

    return HTMLResponse(content=html)
