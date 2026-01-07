from __future__ import annotations

import os
import re
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status
from fastapi import Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.db.session import get_db
from app.models.user import User, UserRole
from app.schemas.auth import SignupResponse, Token, UserOut


router = APIRouter(prefix="/auth", tags=["auth"])

CV_DIR = Path(__file__).resolve().parents[3] / "uploads" / "cv"
CV_DIR.mkdir(parents=True, exist_ok=True)


def _set_auth_cookies(response: Response, *, access_token: str, refresh_token: str) -> None:
    common = {
        "httponly": True,
        "secure": settings.cookie_secure,
        "samesite": "lax",
        "path": "/",
    }
    response.set_cookie("access_token", access_token, max_age=settings.access_token_expire_minutes * 60, **common)
    response.set_cookie(
        "refresh_token",
        refresh_token,
        max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
        **common,
    )


def _clear_auth_cookies(response: Response) -> None:
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")


def _sanitize_filename(name: str) -> str:
    name = os.path.basename(name)
    name = re.sub(r"[^A-Za-z0-9._-]+", "_", name)
    return name[:120] or "cv"


@router.post("/signup", response_model=SignupResponse)
async def signup(
    response: Response,
    email: str = Form(...),
    password: str = Form(..., min_length=8),
    role: UserRole = Form(...),
    cv: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    email_norm = email.strip().lower()

    if role in {UserRole.admin, UserRole.internal_reviewer} and not settings.allow_privileged_signup:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Privileged roles cannot sign up directly",
        )

    if role == UserRole.external_reviewer and cv is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="CV is required")

    exists = db.execute(select(User).where(User.email == email_norm)).scalar_one_or_none()
    if exists:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    try:
        user = User(email=email_norm, hashed_password=hash_password(password), role=role)
        db.add(user)
        db.flush()  # assign user.id without committing

        if role == UserRole.external_reviewer and cv is not None:
            allowed_types = {
                "application/pdf",
                "application/msword",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            }
            if cv.content_type not in allowed_types:
                raise HTTPException(status_code=400, detail="CV must be PDF or Word document")

            content = await cv.read()
            if len(content) > 5 * 1024 * 1024:
                raise HTTPException(status_code=400, detail="CV too large (max 5MB)")

            safe_name = _sanitize_filename(cv.filename or "cv")
            dest = CV_DIR / f"user-{user.id}-{safe_name}"
            dest.write_bytes(content)

            user.cv_filename = safe_name
            user.cv_path = str(dest.relative_to(Path(__file__).resolve().parents[3]))

        db.commit()
        db.refresh(user)
    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise

    access = create_access_token(subject=str(user.id), role=user.role.value)
    refresh = create_refresh_token(subject=str(user.id))
    _set_auth_cookies(response, access_token=access, refresh_token=refresh)

    return SignupResponse(user=UserOut(id=user.id, email=user.email, role=user.role))


@router.post("/token", response_model=Token)
def login(response: Response, form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    email_norm = form.username.strip().lower()
    user = db.execute(select(User).where(User.email == email_norm)).scalar_one_or_none()
    if not user or not verify_password(form.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")

    access = create_access_token(subject=str(user.id), role=user.role.value)
    refresh = create_refresh_token(subject=str(user.id))
    _set_auth_cookies(response, access_token=access, refresh_token=refresh)

    return Token(access_token=access)


@router.post("/logout")
def logout(response: Response):
    _clear_auth_cookies(response)
    return {"ok": True}


@router.post("/refresh", response_model=Token)
def refresh(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    try:
        payload = decode_token(token)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    if payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    user = db.get(User, int(user_id))
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    access = create_access_token(subject=str(user.id), role=user.role.value)
    refresh_new = create_refresh_token(subject=str(user.id))
    _set_auth_cookies(response, access_token=access, refresh_token=refresh_new)

    return Token(access_token=access)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return UserOut(id=user.id, email=user.email, role=user.role)
