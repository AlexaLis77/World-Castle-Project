import { create } from "zustand"
import { api } from "../API/ax"
import { AxiosError } from "axios"
import type { ChatMessageCreate, ChatMessageRead } from "../types/chat_message"
import type { ChatRoomRead } from "../types/chat_room"

export interface ChatResult {
    success: boolean,
    error: string | null,
    data?: ChatRoomRead
}

interface ChatStore {
    rooms: ChatRoomRead[],
    messages: Record<number, ChatMessageRead[]>,
    sockets: Record<number, WebSocket>,

    get_rooms: () => Promise<ChatResult>,
    create_or_get_room: (target_user_id: number) => Promise<ChatResult>,

    get_previous_messages: (room_id: number) => Promise<ChatResult>,

    connect_to_chat: (room_id: number, token: string) => Promise<ChatResult>,
    disconnect: (room_id: number) => void,
    send_message: (room_id: number, message_data: ChatMessageCreate) => Promise<ChatResult>
}

export const useChatStore = create<ChatStore>((set, get) => ({
    rooms: [],
    messages: {},
    sockets: {},

    get_rooms: async () => {
        try {
            const resp = await api.get("chat/rooms")
            set({rooms: resp.data})
            console.log(resp.data)
            return {success: true, error: null}
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось загрузить чат-комнаты!"}
        }
    },

    create_or_get_room: async (target_user_id: number) => {
        try {
            const resp = await api.post(`chat/rooms/${target_user_id}`)
            set((state) => {
                const existing_room = state.rooms.some((room) => room.id == resp.data.id)
                return {
                    rooms: existing_room ? state.rooms : [...state.rooms, resp.data]
            }})
            return {success: true, error: null, data: resp.data}
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось создать или загрузить чат-комнату!"}
        }
    },


    get_previous_messages: async (room_id: number) => {
        try {
            const resp = await api.get(`chat/${room_id}/messages`)
            set((state) => ({
                messages: { ...state.messages, [room_id]: resp.data }
            }))
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось загрузить предыдущие сообщения!"}
        }
    },

    connect_to_chat: async (room_id: number, token: string) => {
        return new Promise((resolve) => {
            const existing_socket = get().sockets[room_id]
            if (existing_socket && existing_socket.readyState == WebSocket.OPEN) {
                resolve({ success: true, error: null })
                return
            }
    
            const websocket = new WebSocket(`ws://localhost:8090/chat/${room_id}?token=${token}`)
    
            websocket.onopen = () => {
                console.log("WS успешно открыт!")
                set((state) => ({
                    sockets: {...state.sockets, [room_id]: websocket},
                    messages: {...state.messages, [room_id]: state.messages[room_id] || []}
                }))
                resolve({ success: true, error: null })
            }

            websocket.onmessage = (ev) => {
                const incoming_message = JSON.parse(ev.data) as ChatMessageRead
                set((state) => {
                    const current_messages = state.messages[room_id]
                    if (current_messages.some((msg) => msg.id == incoming_message.id)) {
                        return state
                    }
                    return {
                        messages: {...state.messages, [room_id]: [...current_messages, incoming_message]}
                    }
                })
            }
    
            websocket.onclose = (ev) => {
                console.log("WS закрыт. Код:", ev.code, "Причина:", ev.reason)
                set((state) => {
                    if (state.sockets[room_id] != websocket) {
                        return state
                    }
                    const current_sockets = {...state.sockets}
                    delete current_sockets[room_id]
                    return {sockets: current_sockets}
                })
            }
    
            websocket.onerror = () => {
                resolve({success: false, error: "Ошибка WebSocket-соединения!"})
            }
        })
    },

    disconnect: async (room_id: number) => {
        if (get().sockets[room_id]) {
            get().sockets[room_id].close()
        }
    },
    
    send_message: async (room_id: number, message_data: ChatMessageCreate) => {
        const websocket = get().sockets[room_id]
        if (!message_data.content) {
            return {success: false, error: "Сообщение не может быть пустым!"}
        }

        if (!websocket || websocket.readyState != WebSocket.OPEN) {
            return {success: false, error: "Соединение закрыто."}
        }

        websocket.send(message_data.content)
        return {success: true, error: null}
    }
}))