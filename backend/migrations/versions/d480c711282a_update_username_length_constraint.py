
"""update username length constraint

Revision ID: d480c711282a
Revises: 656f5ee70fbf
"""

from typing import Sequence, Union

from alembic import op


revision: str = "d480c711282a"
down_revision: Union[str, Sequence[str], None] = "656f5ee70fbf"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.drop_constraint(
        "username_length",
        "users",
        type_="check",
    )

    op.create_check_constraint(
        "username_length",
        "users",
        "length(username) BETWEEN 1 AND 30",
    )


def downgrade() -> None:
    op.drop_constraint(
        "username_length",
        "users",
        type_="check",
    )

    op.create_check_constraint(
        "username_length",
        "users",
        "length(username) BETWEEN 3 AND 30",
    )
