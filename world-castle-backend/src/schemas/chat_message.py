import pydantic
from pydantic import Field, model_validator

from datetime import datetime

class BaseChatMessage(pydantic.BaseModel):
    model_config = pydantic.ConfigDict(from_attributes=True)
    content: str = Field(max_length=10000)

class ChatMessageCreate(BaseChatMessage):
    pass

class ChatMessageRead(BaseChatMessage):
    id: int
    chat_room_id: int
    sender_id: int
    is_read: bool = Field(False)
    created_at: datetime
    updated_at: datetime

class ChatMessageGetResponse(ChatMessageRead):
    username: str

    @model_validator(mode="before")
    @classmethod
    def get_username(cls, data):
        if hasattr(data, "sender") and data.sender is not None:
            data.username = data.sender.username
        return data