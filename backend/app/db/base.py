
from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase


# Consistent names for database constraints and indexes
NAMING_CONVENTION = {
    "ix": "ix_%(table_name)s_%(column_0_name)s",
    "uq": "uq_%(table_name)s_%(column_0_N_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    """
    Shared SQLAlchemy declarative base for CodeArena.

    All database models inherit from this class.
    """

    metadata = MetaData(
        naming_convention=NAMING_CONVENTION
    )
