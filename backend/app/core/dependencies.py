
from typing import Annotated

import redis
from fastapi import Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.db.redis import get_redis
from app.utils.pagination import PaginationParams


# ==========================================
# Database Dependency
# ==========================================

DatabaseSession = Annotated[
    Session,
    Depends(get_db),
]


# ==========================================
# Redis Dependency
# ==========================================

RedisClient = Annotated[
    redis.Redis,
    Depends(get_redis),
]


# ==========================================
# Pagination Dependency
# ==========================================

def get_pagination_params(
    page: int = Query(
        default=1,
        ge=1,
        description="Page number",
    ),
    page_size: int = Query(
        default=20,
        ge=1,
        le=100,
        description="Number of records per page",
    ),
) -> PaginationParams:

    return PaginationParams(
        page=page,
        page_size=page_size,
    )


PaginationDependency = Annotated[
    PaginationParams,
    Depends(get_pagination_params),
]
