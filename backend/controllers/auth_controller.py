from sqlalchemy.orm import Session
from passlib.context import CryptContext
from models.user_model import User
from fastapi import HTTPException
from utils.generate_token import create_access_token

pwd_context = CryptContext(schemes = ["bcrypt"], deprecated = "auto")

def get_hash_pass(password: str):
    return pwd_context.hash(password)

def verify_pass(plain_pwd, hashed_pwd):
    return pwd_context.verify(plain_pwd,hashed_pwd)

def register_user(db:Session, username: str,email: str,password: str):
    existing_user = db.query(User).filter(User.username == username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username already exists")
    hashed_pw = get_hash_pass(password)
    user = User(username = username, email=email, hashed_password = hashed_pw)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def authenticate_user(db: Session, username: str, password: str):
    user = db.query(User).filter(User.username == username).first() # fetches first matched user from table
    if not user:
        return False
    if not verify_pass(password,user.hashed_password):
        return False
    return user
