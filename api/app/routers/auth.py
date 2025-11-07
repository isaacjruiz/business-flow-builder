from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import models
from ..database import get_session
from ..schemas import LoginRequest, TokenResponse, UserPublic
from ..security import create_access_token, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
async def login(credentials: LoginRequest, session: Session = Depends(get_session)):
    user = session.execute(
        select(models.User).where(models.User.email == credentials.email)
    ).scalar_one_or_none()

    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token(
        {
            "sub": str(user.id),
            "email": user.email,
            "name": user.name,
        }
    )

    return TokenResponse(token=token, user=UserPublic.model_validate(user))
