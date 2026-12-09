import pydantic
from pydantic import Field, EmailStr

from datetime import datetime

from typing import Optional


class BaseUser(pydantic.BaseModel):
    username: str = Field(max_length=64)
    email: EmailStr = Field(max_length=125)
    profile_image_path: Optional[str] = Field(None, max_length=255)
    role: str = Field(max_length=64)

class UserCreate(BaseUser):
    password: str = Field()

class UserCreateDB(BaseUser):
    password_hash: str = Field()

class UserRead(BaseUser):
    id: int
    created_at: datetime
    updated_at: datetime

class UserUpdate(pydantic.BaseModel):
    username: Optional[str] = Field(max_length=64)
    email: Optional[EmailStr] = Field(max_length=125)
    password: Optional[str] = Field()

class UserLogin(pydantic.BaseModel):
    email: EmailStr = Field(max_length=125)
    password: str

class UserLoginResponse(BaseUser):
    access_token: str
    token_type: str
    id: int