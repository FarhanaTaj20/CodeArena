import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from sqlalchemy import text

from app.core.logging import setup_logging
from app.db.session import engine
from app.db.redis import (
    check_redis_connection,
    close_redis_connection,
)

logger = logging.getLogger("codearena")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Application startup
    setup_logging()
    logger.info("Starting CodeArena API...")

    try:
        # Verify PostgreSQL connection
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        logger.info("PostgreSQL connection successful.")

        # Verify Redis connection
        if not check_redis_connection():
            raise RuntimeError("Redis connection failed.")

        logger.info("Redis connection successful.")
        logger.info("CodeArena API startup complete.")

        yield

    except Exception:
        logger.exception("CodeArena API startup or runtime failure.")
        raise

    finally:
        # Application shutdown
        logger.info("Shutting down CodeArena API...")

        close_redis_connection()
        engine.dispose()

        logger.info("CodeArena API shutdown complete.")