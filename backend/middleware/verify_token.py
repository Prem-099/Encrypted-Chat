import os
from dotenv import load_dotenv
from jose import jwt, JWTError
from fastapi.security import OAuth2PasswordBearer
from fastapi import Depends, HTTPException

load_dotenv()
SECRET_KEY = os.getenv("SECRET_KEY", "supersecretkey")
ALGORITHM = "HS256"

oauth2_scheme = OAuth2PasswordBearer(tokenUrl = "/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY,algorithm = ALGORITHM)
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code = 401,detailed="Invalid Token")
        return username
    except JWTError:
        raise HTTPException(status_code = 401,detailed = "Invalid token")
