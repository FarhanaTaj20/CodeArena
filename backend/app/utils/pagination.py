
from dataclasses import dataclass
from typing import Generic, TypeVar

from sqlalchemy import func, select
from sqlalchemy.orm import Query, Session


T = TypeVar("T")


@dataclass(frozen=True)
class PaginationParams:
    page: int = 1
    page_size: int = 20

    def __post_init__(self):
        if self.page < 1:
            raise ValueError("Page must be greater than or equal to 1.")

        if self.page_size < 1:
            raise ValueError("Page size must be greater than or equal to 1.")

        if self.page_size > 100:
            raise ValueError("Page size cannot exceed 100.")

    @property
    def offset(self) -> int:
        return (self.page - 1) * self.page_size


@dataclass
class PaginatedResult(Generic[T]):
    items: list[T]
    page: int
    page_size: int
    total: int

    @property
    def total_pages(self) -> int:
        return (self.total + self.page_size - 1) // self.page_size

    @property
    def has_next(self) -> bool:
        return self.page < self.total_pages

    @property
    def has_previous(self) -> bool:
        return self.page > 1


def paginate_query(
    db: Session,
    query: Query,
    params: PaginationParams,
) -> PaginatedResult:
    """
    Paginate a SQLAlchemy legacy Query object.
    """

    total = query.order_by(None).count()

    items = (
        query
        .offset(params.offset)
        .limit(params.page_size)
        .all()
    )

    return PaginatedResult(
        items=items,
        page=params.page,
        page_size=params.page_size,
        total=total,
    )


def paginate_statement(
    db: Session,
    statement,
    params: PaginationParams,
    count_statement=None,
) -> PaginatedResult:
    """
    Paginate a SQLAlchemy 2.x SELECT statement.

    Pass count_statement when the SELECT contains joins,
    grouping, distinct, or other operations that affect
    the number of logical records.
    """

    if count_statement is None:
        count_statement = select(func.count()).select_from(
            statement.order_by(None).subquery()
        )

    total = db.scalar(count_statement) or 0

    paginated_statement = (
        statement
        .offset(params.offset)
        .limit(params.page_size)
    )

    items = list(db.scalars(paginated_statement).all())

    return PaginatedResult(
        items=items,
        page=params.page,
        page_size=params.page_size,
        total=total,
    )
