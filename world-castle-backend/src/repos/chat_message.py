from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import joinedload

from typing import Sequence

from models import ChatMessage, User
from schemas.chat_message import ChatMessageGetResponse, ChatMessageCreate

class ChatMessageRepo:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_messages(self, chat_room_id: int) -> Sequence[ChatMessageGetResponse]:
        statement = select(ChatMessage).options(
            joinedload(ChatMessage.sender).load_only(User.username)
            ).where(ChatMessage.chat_room_id == chat_room_id).order_by(ChatMessage.created_at.asc())
        res = await self.db.execute(statement)
        return res.scalars().all()
    
    async def get_message_by_id(self, message_id: int) -> ChatMessageGetResponse | None:
        statement = select(ChatMessage).options(
            joinedload(ChatMessage.sender).load_only(User.username)
        ).where(ChatMessage.id == message_id)
        res = await self.db.execute(statement)
        return res.scalar_one_or_none()
    
    async def create_message(self, chat_room_id: int, user_id: int, message_data: ChatMessageCreate) -> ChatMessage:
        new_message = ChatMessage(
            **message_data.model_dump(),
            sender_id = user_id,
            chat_room_id = chat_room_id
        )
        self.db.add(new_message)
        await self.db.commit()
        await self.db.refresh(new_message)
        return new_message
