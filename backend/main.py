from fastapi import FastAPI
from db.connect_db import Base,engine
from fastapi.middleware.cors import CORSMiddleware
from routes.logger import router as log_router
from routes.auth_route import router as auth_router
from routes.websocket import router as websocket_router
from routes.reset_pwd import router as reset_pwd_router
from routes.forgot_password import router as forgot_pwd_router
from routes.Token_cleaner import router as token_cleaner_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title = "Encrypted Chat Backend")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)
app.include_router(websocket_router)
app.include_router(log_router)
app.include_router(forgot_pwd_router)
app.include_router(token_cleaner_router)
app.include_router(reset_pwd_router)