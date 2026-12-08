import os
import secrets
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, Cookie
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone

from csrf import create_csrf_token, verify_csrf
from db import get_db
from models import User, UserSession
from security import hash_password, verify_password
from hashlib import sha256

router = APIRouter(prefix="/auth", tags=["Authentication"])

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=15, max_length=128)

class UserResponse(BaseModel):
    id: UUID
    email: str

@router.post("/register", response_model=UserResponse, status_code=201)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = str(payload.email).lower()

    existing_user = db.scalar(
        select(User).where(User.email == email)
    ) 

    if existing_user:
        raise HTTPException(409, "Account already exist")

    user = User(email = email, password_hash = hash_password(payload.password))
    db.add(user)

    try:
        db.commit()
        db.refresh(user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Account already exist") from None

    return UserResponse(id=user.id, email=user.email)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)


@router.post("/login", response_model=UserResponse)
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    email = str(payload.email).lower()

    user = db.scalar(select(User).where(User.email == email))

    if ( not user or not user.is_active or not verify_password(payload.password, user.password_hash)):
        raise HTTPException(401, "Invalid email or password")

    # create a random session token
    token = secrets.token_urlsafe(32)
    token_hash = sha256(token.encode()).hexdigest()

    # save only the token hash
    session = UserSession(
        token_hash = token_hash,
        user_id = user.id,
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    )

    db.add(session)
    db.commit()

    # send the actual token to the browser
    response.set_cookie(
        key = "session",
        value=token,
        httponly=True,
        secure=os.getenv("APP_ENV") != "local",
        samesite="lax",
        max_age=7 * 24 * 60 * 60,
        path="/"
    )

    return UserResponse(id=user.id, email=user.email)

def get_current_user(session_token: str | None = Cookie(default=None, alias="session"), db: Session = Depends(get_db),) -> User:
    if not session_token:
        raise HTTPException(401, "Not authenticated")

    token_hash = sha256(session_token.encode()).hexdigest()

    user_session = db.scalar((select(UserSession).where(UserSession.token_hash == token_hash)))

    if ( not user_session 
        or user_session.revoked_at is not None
        or user_session.expires_at<=datetime.now(timezone.utc)):
        raise HTTPException(401, "Invalid or expired session")

    user = db.get(User, user_session.user_id)

    if not user or not user.is_active:
        raise HTTPException(401, "User account is inactive or unavailable")

    return user


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse(
        id = current_user.id,
        email= current_user.email
    )

@router.post("/logout", status_code=204, dependencies=[Depends(verify_csrf)])
def logout(
    response: Response,
    session_token: str | None = Cookie(default=None, alias="session"),
    db: Session = Depends(get_db),
) -> None:
    if session_token:
        token_hash = sha256(session_token.encode()).hexdigest()
        session = db.get(UserSession, token_hash)

        if session and session.revoked_at is None:
            session.revoked_at = datetime.now(timezone.utc)
            db.commit()

    response.delete_cookie(
        key = "session",
        path="/",
        httponly=True,
        secure=os.getenv("APP_ENV") != "local",
        samesite="lax"
    )

@router.get("/csrf")
def get_csrf(response: Response,
             current_user: User = Depends(get_current_user),
             session_token: str | None = Cookie(default=None, alias="session")):
    if not session_token:
        raise HTTPException(401, "Not autenticated")

    response.headers["Cache-Control"] = "no-store"
    return {
        "csrf_token": create_csrf_token(session_token)
    }