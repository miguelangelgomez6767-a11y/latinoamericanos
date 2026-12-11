from pathlib import Path

from app.core.config import settings
from app.core.security import hash_password, validate_password_policy
from app.db.session import engine
from app.models.models import Usuario
from sqlalchemy.orm import Session


def bootstrap_database() -> None:
    sql_path = Path(__file__).resolve().parents[2] / "database.sql"
    sql = sql_path.read_text(encoding="utf-8")
    with engine.begin() as connection:
        cursor = connection.connection.cursor()
        try:
            cursor.execute(sql)
        finally:
            cursor.close()

    if settings.ADMIN_INITIAL_PASSWORD:
        validate_password_policy(settings.ADMIN_INITIAL_PASSWORD)
        with Session(engine) as session:
            admin = (
                session.query(Usuario)
                .join(Usuario.rol)
                .filter(Usuario.email == "admin@latinoamericanos.com")
                .first()
            )
            if admin:
                admin.password_hash = hash_password(settings.ADMIN_INITIAL_PASSWORD)
                session.commit()


if __name__ == "__main__":
    bootstrap_database()
