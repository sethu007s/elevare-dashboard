# backend/database.py
from flask_sqlalchemy import SQLAlchemy
from contextlib import contextmanager
app.config["SQLALCHEMY_DATABASE_URI"] = (
    "mysql+pymysql://root:password@localhost/elevare_db"
)

# Single shared SQLAlchemy instance used across the app
db = SQLAlchemy()


def init_db(app):
    """
    Initialize the SQLAlchemy instance with the Flask app.
    Call this from create_app() (or app factory) before using models.
    Example:
        from database import init_db
        init_db(app)
    """
    db.init_app(app)


@contextmanager
def get_session_scope():
    """
    Optional convenience context manager to get a session scope
    when you need to run multiple DB operations outside of Flask request context.

    Usage:
        from database import get_session_scope
        with get_session_scope() as session:
            session.add(obj)
            session.commit()
    """
    session = db.session
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
