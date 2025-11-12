from pydantic import BaseModel

class ChangePwd(BaseModel):
    org: str
    newpwd : str