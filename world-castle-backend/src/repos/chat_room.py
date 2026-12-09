from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from sqlalchemy.orm import joinedload

from typing import Sequence

from models.chat_room import ChatRoom
from models.user import User

from schemas.chat_room import ChatRoomGetResponse
class ChatRoomRepo:
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_or_create_room(self, current_user_id: int, target_user_id: int) -> ChatRoomGetResponse:
        user1, user2 = min(current_user_id, target_user_id), max(current_user_id, target_user_id)

        statement = select(ChatRoom).options(
            joinedload(ChatRoom.user1).load_only(User.id, User.username),
            joinedload(ChatRoom.user2).load_only(User.id, User.username),
        ).where(ChatRoom.user1_id == user1, ChatRoom.user2_id == user2)
        
        res = await self.db.execute(statement)
        room = res.scalar_one_or_none()

        if room:
            return room
        else:
            new_room = ChatRoom(user1_id=user1, user2_id=user2)
            self.db.add(new_room)
            await self.db.commit()
            await self.db.refresh(new_room)
            return new_room

    async def is_participant(self, room_id: int, user_id: int) -> bool:
        stmt = select(ChatRoom.id).where(
            ChatRoom.id == room_id,
            or_(ChatRoom.user1_id == user_id, ChatRoom.user2_id == user_id)
        )
        res = await self.db.execute(stmt)
        return res.scalar_one_or_none() is not None

    async def get_user_rooms(self, user_id: int) -> Sequence[ChatRoomGetResponse]:
        statement = select(ChatRoom).options(
            joinedload(ChatRoom.user1).load_only(User.id, User.username),
            joinedload(ChatRoom.user2).load_only(User.id, User.username),
        ).where(or_(ChatRoom.user1_id == user_id, ChatRoom.user2_id == user_id)).order_by(ChatRoom.updated_at.desc())
        
        res = await self.db.execute(statement)
        return res.scalars().all()