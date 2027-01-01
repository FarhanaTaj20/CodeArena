from app.core.constants import UserRole


def get_user_role(user) -> UserRole:
    """
    Determine a user's role using the existing is_admin field.
    """

    if user is None:
        raise ValueError("User cannot be None.")

    if user.is_admin:
        return UserRole.ADMIN

    return UserRole.STUDENT


def has_role(user, required_role: UserRole) -> bool:
    """
    Check whether a user has the required role.
    """

    if user is None:
        return False

    return get_user_role(user) == required_role


def is_admin(user) -> bool:
    return has_role(user, UserRole.ADMIN)


def is_student(user) -> bool:
    return has_role(user, UserRole.STUDENT)