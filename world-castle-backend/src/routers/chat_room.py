from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import ValidationError
from typing import Sequence
import jwt
from os import getenv

from database import get_db
from security import get_current_user

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from connection_manager import ConnectionManager
from repos.chat_message import ChatMessageRepo
from repos.chat_room import ChatRoomRepo
from repos.user import UserRepo

from schemas.user import UserRead
from schemas.chat_message import ChatMessageCreate, ChatMessageGetResponse
from schemas.chat_room import ChatRoomGetResponse

router = APIRouter()
connection_manager = ConnectionManager()
SECRET_KEY = getenv("SECRET_KEY")

@router.post("/rooms/{target_user_id}")
async def start_chat(target_user_id: int, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> ChatRoomGetResponse | None:
    """Создает или получает существующую чат-комнату."""
    if target_user_id == user.id:
        raise HTTPException(status_code=400, detail="Нельзя создать чат с самим собой.")
    target_user = await UserRepo(db).get_by_id(target_user_id)
    if not target_user:
        raise HTTPException(status_code=404, detail="Собеседник не найден!")
    return await ChatRoomRepo(db).get_or_create_room(user.id, target_user_id)

@router.get("/rooms")
async def get_rooms(user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> Sequence[ChatRoomGetResponse]:
    """Получает все чат-комнаты пользователя."""
    return await ChatRoomRepo(db).get_user_rooms(user.id)

@router.get("/{chat_room_id}/messages")
async def get_messages(chat_room_id: int, user: UserRead = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> Sequence[ChatMessageGetResponse]:
    """Получает предыдущие сообщения, отправленные в чате."""
    if not await ChatRoomRepo(db).is_participant(chat_room_id, user.id):
        raise HTTPException(status_code=403, detail="Нет доступа к этому чату")
    return await ChatMessageRepo(db).get_messages(chat_room_id)

@router.websocket("/{chat_room_id}")
async def websocket_endpoint(websocket: WebSocket, chat_room_id: int, token: str = Query(...), db: AsyncSession = Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        user_id_str = payload.get("user_id")

    except Exception:
        await websocket.close(code=1008)
        return

    if user_id_str:
        user_id = int(user_id_str)
        if not await ChatRoomRepo(db).is_participant(chat_room_id, user_id):
            await websocket.close(code=1008)
            return
        
        await connection_manager.connect(websocket, chat_room_id, user_id)

        try:
            while True:
                data = await websocket.receive_text()
                try:
                    new_message = ChatMessageCreate(content=data)
                except ValidationError:
                    await websocket.send_json({"error": "Сообщение слишком длинное или пустое."})
                    continue

                message_in_db = await ChatMessageRepo(db).create_message(chat_room_id, user_id, new_message)
                if message_in_db:
                    message_joined_load = await ChatMessageRepo(db).get_message_by_id(message_in_db.id)
                    message_schema = ChatMessageGetResponse.model_validate(message_joined_load)
                    await connection_manager.broadcast(message_schema)
        except WebSocketDisconnect:
            connection_manager.disconnect(chat_room_id, user_id)