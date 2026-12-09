import type { ChatMessageRead } from "../types/chat_message";

export default function MessageComponent ({message, user_id} : {message: ChatMessageRead, user_id: number}) {
    return (
        <div className={`message-${message.sender_id == user_id ? "right" : "left"}`}>
            <div className="username-in-message">{message.username}</div>
            <div className="msg-content">
                {message.content}
            </div>
        </div>
    )
}