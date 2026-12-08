import hmac
import os
from hashlib import sha256

from fastapi import Cookie, Header, HTTPException


def create_csrf_token(session_token: str) -> str:
    secret = os.environ["CSRF_SECRET"]

    return hmac.new(
        secret.encode(),
        session_token.encode(),
        sha256
    ).hexdigest()


def verify_csrf(session_token: str | None = Cookie(default=None, alias="session"), 
                csrf_token: str | None = Header(default=None, alias="X-CSRF-Token")) -> None:
    if session_token is None:
        return

    expected_token = create_csrf_token(session_token)
    if not csrf_token or not hmac.compare_digest(csrf_token.encode(), expected_token.encode()):
        raise HTTPException(403, "Invalid CSRF token")
    
