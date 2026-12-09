import { useEffect, useRef, useState } from "react";
import { useChatStore } from "../stores/chatStore";
import { useAuthStore } from "../stores/authStore";
import MessageComponent from "./message";
import type { ChatMessageCreate } from "../types/chat_message";

import "../styles/chat-view-style.css"
import PopUpMessage from "./popup-msg";

export default function ChatRoom({ room_id }: { room_id: number }) {
    const [msgData, setMsgData] = useState<ChatMessageCreate>({ content: "" })
    const current_user = useAuthStore((state) => state.current_user)

    const [error, setError] = useState<string | null>(null)

    const ChatStore = useChatStore()

    const current_room = ChatStore.rooms.find((room) => room.id == room_id)

    const companion_name = current_room ?
        current_room.user1_id == current_user?.id ? current_room.user2_username : current_room.user1_username
        : null

    const messagesContainerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTo({
                top: messagesContainerRef.current.scrollHeight,
                behavior: "smooth"
            })
        }
    }, [ChatStore.messages[room_id]]);

    useEffect(() => {
        setError(null)
        const init_chat = async () => {
            try {
                if (!current_room) {
                    await ChatStore.get_rooms()
                }
                if (current_user?.access_token) {
                    await ChatStore.get_previous_messages(room_id)
                    await ChatStore.connect_to_chat(room_id, current_user.access_token)
                }
            } catch (err) {
                setError("Ошибка инициализации чата!")
            }
        }
        init_chat()

        return () => {
            ChatStore.disconnect(room_id)
        }
    }, [room_id, current_user?.access_token])

    return (
        <div className="chat-window">
            <div className="chat-title">
                {companion_name}
            </div>
            <div className="messages" ref={messagesContainerRef}>
                {current_user && current_user.id && ChatStore.messages[room_id]?.length > 0 &&
                    ChatStore.messages[room_id].map((msg) => <MessageComponent key={msg.id} message={msg} user_id={current_user.id} />)
                }
            </div>
            <div className="enter-msg-cont">
                <input
                    id="enter-msg-input"
                    placeholder="Введите сообщение..."
                    value={msgData.content}
                    onChange={(ev) => setMsgData({
                        ...msgData,
                        content: ev.target.value
                    })}
                ></input>
                <button
                    className="send-msg-btn"
                    onClick={async (ev) => {
                        ev.stopPropagation()
                        setError(null)
                        let resp = await ChatStore.send_message(room_id, { content: msgData.content })
                        if (resp.success) {
                            setMsgData({
                                ...msgData,
                                content: ""
                            })
                        } else {
                            setError(`Сообщение не отправлено: ${resp.error}`)
                        }
                    }}
                >Отправить</button>
            </div>
            {error && <PopUpMessage visibility_status={true} msg_text={error} />}
        </div>
    )
}