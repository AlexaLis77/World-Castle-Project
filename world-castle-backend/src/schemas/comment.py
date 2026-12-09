import pydantic
from pydantic import Field, model_validator

from typing import Optional
from datetime import datetime


class BaseComment(pydantic.BaseModel):
    content: str = Field(max_length=10000)
    rating: int = Field(ge=1, le=5)

class CommentCreate(BaseComment):
    pass

class CommentUpdate(pydantic.BaseModel):
    content: str = Field(max_length=10000)

class CommentRead(BaseComment):
    id: int
    user_id: int
    location_id: int
    created_at: datetime
    updated_at: datetime

class CommentGetResponse(CommentRead):
    author_username: str
    profile_image_path: Optional[str] = Field(None)
    
    @model_validator(mode="before")
    @classmethod
    def get_user_data(cls, data):
        if hasattr(data, "user") and data.user is not None:
            data.author_username = data.user.username
            data.profile_image_path = data.user.profile_image_path
        return data


