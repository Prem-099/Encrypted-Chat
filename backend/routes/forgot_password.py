import secrets 
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from db.connect_db import get_db
from models.user_model import User
from models.password_reset import PasswordReset
from mailtrap.emails import send_reset_email
from schemas.ResetPwd import ResetRequest
from datetime import datetime, timedelta, timezone

router = APIRouter(prefix="/forgot-password")

@router.post("/reset-request")
def request_password_email(payload: ResetRequest, db: Session= Depends(get_db)):
    email = payload.email
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    expires_at = datetime.utcnow() + timedelta(minutes=15)
    token = secrets.token_urlsafe(32)
    reset_entry = PasswordReset(email=email,token=token,expires_at=expires_at)
    db.add(reset_entry)
    db.commit()

    send_reset_email(email, token)
    return{"message":"Password reset email sent"}

@router.post("/reset-pwd")
def reset_password(token: str= Body(...), new_password:str = Body(...), db: Session = Depends(get_db)):
    reset_entry = db.query(PasswordReset).filter(PasswordReset.token == token, PasswordReset.used == False).first()
    if reset_entry is None or reset_entry.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Token has expired")
    if not reset_entry:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    user = db.query(User).filter(User.email == reset_entry.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not available or not registered!")
    
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated = "auto")
    user.hashed_password = pwd_context.hash(new_password)

    reset_entry.used = True
    db.commit()
    return {"message":"Password Reset Successful!"}

