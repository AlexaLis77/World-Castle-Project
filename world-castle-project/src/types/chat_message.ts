export interface BaseChatMessage {
    content: string
}

export interface ChatMessageCreate extends BaseChatMessage {

}

export interface ChatMessageRead extends BaseChatMessage {
    id: number,
    room_id: number,
    sender_id: number,
    is_read: boolean,
    username: string,
    created_at: string,
    updated_at: string
}