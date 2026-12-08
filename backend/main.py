import os
from typing import Literal
from uuid import UUID

from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from auth import router as auth_router, get_current_user
from sqlalchemy import select
from sqlalchemy.orm import Session

from db import get_db
from models import Issue as IssueModel, User
from csrf import verify_csrf

app = FastAPI()

trusted_origins = {
    os.environ["FRONTEND_ORIGIN"],
    os.environ["API_ORIGIN"],
}

@app.middleware("http")
async def check_request_origin(request: Request, call_next):
    if request.method in {"POST", "PATCH", "DELETE", "PUT"}:
        origin = request.headers.get("origin")

        if origin not in trusted_origins:
            return JSONResponse(
                status_code=403,
                content={"detail": "Untrusted request origin"}
            )

    return await call_next(request)

    
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ["FRONTEND_ORIGIN"]],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Content-type", "X-CSRF-Token"],
)
app.include_router(auth_router)

class IssueResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    status: Literal["open", "resolved"]

class IssueCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)

class IssueUpdate(BaseModel):
    status: Literal["open", "resolved"]


def find_own_issue(db: Session, issue_id: int, user_id: UUID) -> IssueModel:
    issue = db.scalar(select(IssueModel).where(IssueModel.id == issue_id, IssueModel.owner_id == user_id,))
    if issue is None:
        raise HTTPException(404, "Issue not found")

    return issue


@app.get("/issues", response_model=list[IssueResponse])
def get_issues(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.scalars(
        select(IssueModel)
        .where(IssueModel.owner_id == current_user.id)
        .order_by(IssueModel.id)
    ).all()

@app.post("/issues", response_model=IssueResponse, status_code=201, dependencies=[Depends(verify_csrf)])
def create_issue(payload: IssueCreate, db: Session = Depends(get_db) ,current_user: User =Depends(get_current_user)):
    title = payload.title.strip()

    if not title:
        raise HTTPException(status_code=400, detail="Title is required")

    issue = IssueModel(
        title=title,
        status="open",
        owner_id = current_user.id
    )
    db.add(issue)
    db.commit()
    db.refresh(issue)

    return issue


@app.patch("/issues/{issue_id}", response_model=IssueResponse, dependencies=[Depends(verify_csrf)])
def update_issue(issue_id: int, payload: IssueUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    issue = find_own_issue(db, issue_id, current_user.id)
    issue.status = payload.status

    db.commit()
    db.refresh(issue)

    return issue

@app.get("/issues/{issue_id}", response_model = IssueResponse)
def get_issue(issue_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return find_own_issue(db, issue_id, current_user.id)

