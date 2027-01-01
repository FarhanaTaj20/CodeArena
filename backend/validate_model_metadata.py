
import app.models

from sqlalchemy import CheckConstraint, UniqueConstraint
from app.db.base import Base


metadata = Base.metadata

print("=" * 75)
print("CODEARENA DATABASE METADATA VALIDATION")
print("=" * 75)

print(f"Total tables: {len(metadata.tables)}")
print()

total_foreign_keys = 0
total_indexes = 0
all_targets_resolved = True

for table in sorted(metadata.tables.values(), key=lambda item: item.name):
    foreign_keys = list(table.foreign_keys)
    indexes = list(table.indexes)

    unique_constraints = [
        constraint.name
        for constraint in table.constraints
        if isinstance(constraint, UniqueConstraint)
    ]

    check_constraints = [
        constraint.name
        for constraint in table.constraints
        if isinstance(constraint, CheckConstraint)
    ]

    total_foreign_keys += len(foreign_keys)
    total_indexes += len(indexes)

    for foreign_key in foreign_keys:
        if foreign_key.column.table not in metadata.tables.values():
            all_targets_resolved = False

    print(f"TABLE: {table.name}")
    print(f"  Columns: {len(table.columns)}")
    print(f"  Foreign keys: {len(foreign_keys)}")
    print(f"  Unique constraints: {unique_constraints}")
    print(f"  Indexes: {[index.name for index in indexes]}")
    print(f"  Check constraints: {check_constraints}")
    print()

print("=" * 75)
print("TOTAL FOREIGN KEYS:", total_foreign_keys)
print("TOTAL INDEXES:", total_indexes)
print("ALL FOREIGN KEY TARGETS RESOLVED:", all_targets_resolved)
print("METADATA VALIDATION: COMPLETE")
print("=" * 75)
