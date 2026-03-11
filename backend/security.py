import secrets
from functools import wraps

import bcrypt
from flask import abort, session


CSRF_SESSION_KEY = "csrf_token"


def hash_password(plain_text: str) -> str:
    return bcrypt.hashpw(plain_text.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain_text: str, password_hash: str) -> bool:
    return bcrypt.checkpw(plain_text.encode("utf-8"), password_hash.encode("utf-8"))


def generate_csrf_token() -> str:
    token = session.get(CSRF_SESSION_KEY)
    if not token:
        token = secrets.token_urlsafe(32)
        session[CSRF_SESSION_KEY] = token
    return token


def validate_csrf(token: str) -> bool:
    expected = session.get(CSRF_SESSION_KEY)
    return bool(expected and token and secrets.compare_digest(expected, token))


def login_required(view_func):
    @wraps(view_func)
    def wrapped(*args, **kwargs):
        if not session.get("admin_user"):
            abort(401)
        return view_func(*args, **kwargs)

    return wrapped
