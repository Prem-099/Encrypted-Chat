from sqlalchemy import Column,Boolean, String, Integer, DateTime
from sqlalchemy.sql import func
from db.connect_db import Base

class PasswordReset(Base):
    __tablename__ = "password_resets"

    id = Column(Integer, primary_key = True, index=True)
    email = Column(String, nullable = False)
    token = Column(String, unique = True, nullable = False)
    used = Column(Boolean, default=False)
    expires_at = Column(DateTime(timezone=True), nullable = False, index=True)
    created_at = Column(DateTime(timezone=True), server_default = func.now())
