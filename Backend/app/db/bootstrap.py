from pathlib import Path

from app.db.session import engine


def bootstrap_database() -> None:
    sql_path = Path(__file__).resolve().parents[2] / "database.sql"
    sql = sql_path.read_text(encoding="utf-8")
    with engine.begin() as connection:
        cursor = connection.connection.cursor()
        try:
            cursor.execute(sql)
        finally:
            cursor.close()


if __name__ == "__main__":
    bootstrap_database()
