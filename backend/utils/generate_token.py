from datetime import datetime, timedelta
from jose import jwt
import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "supersecretkey")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE = 30

# data = username which is used to create token

def create_access_token(data : dict,expires_delta: int = ACCESS_TOKEN_EXPIRE):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes= expires_delta)
    to_encode.update({"exp":expire})   # {"sub": username, "exp": expire}
    token = jwt.encode(to_encode,SECRET_KEY,algorithm=ALGORITHM)

    return token
