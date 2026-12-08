from datetime import timedelta

from fastapi import Response
from sqlalchemy import delete
from sqlalchemy.orm import Session

from .crypto import digest, token
from .database import now
from .identities import SESSION_COOKIE
from .models_auth import LoginSession, User
from .settings import settings


def issue_session(db: Session, response: Response, user: User, previous: str | None) -> None:
    timestamp = now(db)
    db.execute(delete(LoginSession).where(LoginSession.expires_at <= timestamp))
    if previous:
        db.execute(delete(LoginSession).where(LoginSession.token_hash == digest(previous)))
    raw = token()
    db.add(
        LoginSession(
            token_hash=digest(raw), user_id=user.id, expires_at=timestamp + timedelta(days=14)
        )
    )
    db.commit()
    response.set_cookie(
        SESSION_COOKIE,
        raw,
        max_age=14 * 86400,
        secure=settings.secure_cookies,
        httponly=True,
        samesite="lax",
    )
