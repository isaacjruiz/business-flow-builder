from sqlalchemy import select

from app.database import SessionLocal, create_all_tables
from app.models import User
from app.security import hash_password


def seed() -> None:
    create_all_tables()
    session = SessionLocal()
    try:
        email = "demo@example.com"
        user = session.execute(select(User).where(User.email == email)).scalar_one_or_none()

        if user:
            user.name = "Demo User"
            user.password_hash = hash_password("Password123!")
            print("Updated existing demo user")
        else:
            user = User(
                email=email,
                name="Demo User",
                password_hash=hash_password("Password123!"),
            )
            session.add(user)
            print("Created demo user")

        session.commit()
        print("Seed complete - credentials demo@example.com / Password123!")
    finally:
        session.close()


if __name__ == "__main__":
    seed()
