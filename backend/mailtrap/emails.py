from mailtrap.mailtrapConfig import MAILTRAP_HOST,FROM_EMAIL,MAILTRAP_PASS,MAILTRAP_PORT,MAILTRAP_USER
from email.message import EmailMessage
import smtplib
from .emailTemplates import password_reset_template

def send_reset_email(to_email: str, token: str):
    msg = EmailMessage()
    msg["Subject"] = "Password Reset Request"
    msg["From"] = FROM_EMAIL
    msg["To"] = to_email
    msg.set_content("Your email client does not support HTML messages.")
    msg.add_alternative(password_reset_template(token), subtype="html")

    try:
        with smtplib.SMTP(MAILTRAP_HOST, MAILTRAP_PORT) as server:
            server.starttls()
            server.login(MAILTRAP_USER, MAILTRAP_PASS)
            server.send_message(msg)
    except Exception as e:
        print(f"Failed to send email: {e}")
        raise