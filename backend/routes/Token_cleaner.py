from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db.connect_db import get_db
from models.password_reset import PasswordReset

router = APIRouter(prefix="/api")

@router.get("/token-cleaner")
def token_cleaner(token:str, db: Session = Depends(get_db)):
    token_entry = db.query(PasswordReset).filter(PasswordReset.token == token).first()

    if not token_entry:
        raise HTTPException(status_code=404, detail="Token not found")

    db.delete(token_entry)
    db.commit()

    return{"message":"Token successfully deleted"}