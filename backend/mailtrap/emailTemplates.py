def password_reset_template(token: str):
    reset_link = f"http://localhost:5173/reset-pwd?token={token}"
    return f"""
    <div style="font-family: Arial, sans-serif; color: #333;">
      <h3>Password Reset Request</h3>
      <p>Click the link below to reset your password:</p>
      <p><a href="{reset_link}" style="color: #1a73e8;">Reset Your Password</a></p>
      <p>The link is one time usable and will be expired in 15 minutes from issue!</p>
    </div>
    """

