
from argon2 import PasswordHasher
from argon2.exceptions import (
    InvalidHashError,
    VerificationError,
    VerifyMismatchError,
)


# Argon2id password hashing configuration
password_hasher = PasswordHasher(
    time_cost=3,
    memory_cost=65536,
    parallelism=4,
    hash_len=32,
    salt_len=16,
)


def hash_password(password: str) -> str:
    """
    Hash a plain-text password using Argon2id.
    """

    if not isinstance(password, str) or not password:
        raise ValueError("Password must be a non-empty string.")

    return password_hasher.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str,
) -> bool:
    """
    Verify a password against its Argon2 hash.
    """

    if not isinstance(plain_password, str):
        return False

    if not isinstance(hashed_password, str):
        return False

    try:
        return password_hasher.verify(
            hashed_password,
            plain_password,
        )

    except (
        VerifyMismatchError,
        VerificationError,
        InvalidHashError,
    ):
        return False


def needs_rehash(hashed_password: str) -> bool:
    """
    Check whether a password hash needs updated parameters.
    """

    try:
        return password_hasher.check_needs_rehash(
            hashed_password
        )

    except (VerificationError, InvalidHashError):
        return False
