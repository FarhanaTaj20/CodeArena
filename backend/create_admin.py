
from getpass import getpass

from sqlalchemy import select, or_

from app.db.session import SessionLocal
from app.models.user import User
from app.models.password_credential import PasswordCredential
from app.models.user_profile import UserProfile
from app.security.passwords import hash_password


def main():
    print("\n=== CodeArena Admin Account Creation ===\n")

    username = input("Admin username: ").strip()
    email = input("Admin email: ").strip().lower()
    password = getpass("Admin password: ")
    confirm_password = getpass("Confirm password: ")

    if len(username) < 3 or len(username) > 30:
        print("Username must be between 3 and 30 characters.")
        return

    if len(email) < 5 or len(email) > 255 or "@" not in email:
        print("Enter a valid email address.")
        return

    if len(password) < 8 or len(password) > 128:
        print("Password must be between 8 and 128 characters.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    db = SessionLocal()

    try:
        existing = db.scalar(
            select(User).where(
                or_(
                    User.username == username,
                    User.email == email,
                )
            )
        )

        if existing:
            print("Username or email already exists.")
            return

        admin = User(
            username=username,
            email=email,
            is_active=True,
            is_verified=True,
            is_admin=True,
        )

        db.add(admin)
        db.flush()

        credential = PasswordCredential(
            user_id=admin.id,
            password_hash=hash_password(password),
        )

        profile = UserProfile(
            user_id=admin.id,
            display_name=username,
        )

        db.add_all([credential, profile])
        db.commit()

        print("\nAdmin account created successfully.")
        print(f"Username: {admin.username}")
        print(f"Email: {admin.email}")
        print(f"Role: ADMIN")
        print(f"User ID: {admin.id}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    main()
