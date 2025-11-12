from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db.connect_db import get_db
from controllers.auth_controller import register_user, authenticate_user
from utils.generate_token import create_access_token
from fastapi.security import OAuth2PasswordRequestForm
from schemas.user import RegisterUser

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register")
def register(user: RegisterUser, db: Session = Depends(get_db)):
    new_user = register_user(db, user.username, user.email, user.password)
    return {"msg": f"User {new_user.username} registered successfully"}

@router.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid Credentials")
    token = create_access_token({"sub": user.username})
    return {"access_token": token, "token_type": "bearer", "username": user.username}
