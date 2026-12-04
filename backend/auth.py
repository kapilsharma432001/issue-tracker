from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from db import get_db
from models import User
from security import hash_password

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
