import os
import secrets
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone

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
