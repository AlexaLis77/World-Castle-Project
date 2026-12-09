from fastapi import WebSocket
from typing import Dict

from schemas.chat_message import ChatMessageGetResponse

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, Dict[int, WebSocket]] = {}

    async def connect(self, websocket: WebSocket, chat_room_id: int, user_id: int):
        """Устанавливает соединение с пользователем."""
        await websocket.accept()
        if chat_room_id not in self.active_connections:
            self.active_connections[chat_room_id] = {}
        self.active_connections[chat_room_id][user_id] = websocket

    def disconnect(self, chat_room_id: int, user_id: int):
        """Закрывает соединение и удаляет его из списка активных соединений. Закрывает чат по заявке, если соединений больше нет."""
        if chat_room_id in self.active_connections and user_id in self.active_connections[chat_room_id]:
            del self.active_connections[chat_room_id][user_id]
            if not self.active_connections[chat_room_id]:
                del self.active_connections[chat_room_id]

    async def broadcast(self, message_data: ChatMessageGetResponse):
        """Отправляет сообщение пользователю."""
        if message_data.chat_room_id in self.active_connections:
            for user_id, connection in self.active_connections[message_data.chat_room_id].items():
                sending_message = {
                    **message_data.model_dump(mode="json"),
                    "is_self": user_id == message_data.sender_id
                }
                await connection.send_json(sending_message)
                