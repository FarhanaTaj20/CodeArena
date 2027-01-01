from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.db.redis import check_redis_connection

router = APIRouter()


@router.get("/health", summary="Check application health")
def health_check(db: Session = Depends(get_db)):
    # Check PostgreSQL
    db.execute(text("SELECT 1"))

    # Check Redis
    redis_healthy = check_redis_connection()

    if not redis_healthy:
        return {
            "status": "degraded",
            "database": "connected",
            "redis": "disconnected",
        }

    return {
        "status": "healthy",
        "database": "connected",
        "redis": "connected",
    }