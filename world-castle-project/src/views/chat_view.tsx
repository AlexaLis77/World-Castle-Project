import { useEffect, useState } from "react";
import { useChatStore } from "../stores/chatStore";
import { useAuthStore } from "../stores/authStore";
import ChatRoom from "../components/chat_room";
import { useSearchParams } from "react-router";

export default function ChatView() {    
    const [searchParams] = useSearchParams()
    const roomID = Number(searchParams.get("roomID"))

    const [activeRoom, setActiveRoom] = useState<number | null>(roomID ? roomID : null)

    const current_user = useAuthStore((state) => state.current_user)
    const rooms = useChatStore((state) => state.rooms)
    const get_rooms = useChatStore((state) => state.get_rooms)

    useEffect(() => {
        if (current_user?.access_token) {
            get_rooms();
        }
    }, [current_user?.access_token]);

    return (
        <div className="chat-view">
            <div className="chat-sidebar">
                <div className="sidebar-header">Диалоги</div>
                <div className="rooms-list">
                    {rooms.length == 0 ? (
                        <div className="empty-rooms">У вас пока нет чатов</div>
                    ) : (
                        rooms.map((room) => {
                            const companion_name = room.user1_id === current_user?.id ? room.user2_username : room.user1_username
                            const isActive = room.id == activeRoom;

                            return (
                                <div
                                    key={room.id}
                                    className={`room ${isActive ? "active" : ""}`}
                                    onClick={(ev) => {
                                        ev.stopPropagation()
                                        setActiveRoom(room.id)
                                    }} 
                                >{companion_name}</div>
                            );
                        })
                    )}
                </div>
            </div>

            {activeRoom
                ? <ChatRoom room_id={activeRoom} />
                : <div className="no-active-chat">Выберите диалог слева, чтобы начать общение.</div>
            }
        </div>
    );
}