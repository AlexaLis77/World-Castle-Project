import pydantic
from pydantic import Field, model_validator

from typing import Optional
from datetime import datetime


class ChatRoomRead(pydantic.BaseModel):
    id: int
    user1_id: int
    user2_id: int
    created_at: datetime
    updated_at: datetime

class ChatRoomGetResponse(ChatRoomRead):
    user1_username: str
    user2_username: str

    @model_validator(mode="before")
    @classmethod
    def get_usernames(cls, data):
        if hasattr(data, "user1") and data.user1 is not None:
            data.user1_username = data.user1.username
        if hasattr(data, "user2") and data.user2 is not None:
            data.user2_username = data.user2.username
        return data