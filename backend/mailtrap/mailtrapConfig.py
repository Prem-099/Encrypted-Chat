import os
from dotenv import load_dotenv

load_dotenv()

MAILTRAP_HOST = os.getenv("MAILTRAP_HOST")
MAILTRAP_PORT = int(os.getenv("MAILTRAP_PORT", 587))
MAILTRAP_USER = os.getenv("MAILTRAP_USER")
MAILTRAP_PASS = os.getenv("MAILTRAP_PASS")
FROM_EMAIL = os.getenv("FROM_EMAIL", "noreply@example.com")