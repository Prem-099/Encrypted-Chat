from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/admin")

class LogMessage(BaseModel):
    message: str

@router.post("/log")
async def log_message(log: LogMessage):
    print(log.message)
    return {"status" : "logged"}

