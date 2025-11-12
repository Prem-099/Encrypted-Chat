from db.connect_db import get_db
from sqlalchemy.orm import Session
from models.user_model import User
from fastapi import APIRouter,Depends,HTTPException,Body

router = APIRouter(prefix="/user")

@router.post("/reset-pwd")
def reset_pwd(org: str = Body(...), newpwd: str = Body(...),user:str = Body(...), db: Session = Depends(get_db)):
    reset_entry = db.query(User).filter(User.username == user).first()
    if reset_entry is None:
        raise HTTPException(status_code=400, detail="Invalid user or username")
    
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated = "auto")
    
    if not pwd_context.verify(org, reset_entry.hashed_password):
        raise HTTPException(status_code=404, detail="Incorrect password")
        
    reset_entry.hashed_password = pwd_context.hash(newpwd)

    db.commit()
    return {"message" : "password reset successful"}
    