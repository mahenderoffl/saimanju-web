import psycopg2
from contextlib import contextmanager
from flask import current_app


@contextmanager
def get_db_conn():
    conn = psycopg2.connect(current_app.config["DATABASE_URL"])
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
