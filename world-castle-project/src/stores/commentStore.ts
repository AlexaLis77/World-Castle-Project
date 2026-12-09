import { create } from "zustand"
import { api } from "../API/ax"
import { AxiosError } from "axios"
import type { CommentCreate, CommentRead } from "../types/comment"

export interface commentResult {
    success: boolean,
    error: string | null
}

interface CommentStore {
    comments: Record<number, CommentRead[]>,

    getCommentsToLocation: (location_id: number) => Promise<commentResult>,
    addComment: (data: CommentCreate, location_id: number) => Promise<commentResult>,
    deleteComment: (comment_id: number, location_id: number) => Promise<commentResult>
}

export const useCommentStore = create<CommentStore>((set, get) => ({
    comments: {},
    getCommentsToLocation: async (location_id: number) => {
        try {
            const resp = await api.get(`/locations/${location_id}/comments`)
            set((state) => ({
                comments: { ...state.comments, [location_id]: resp.data }
            }
            ))
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось загрузить комментарии!"}
        }
    },


    addComment: async (data: CommentCreate, location_id: number) => {
        try {
            await api.post(`/locations/${location_id}/comments`, data)
            await get().getCommentsToLocation(location_id)
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при добавлении комментария!"}
        }
    },

    deleteComment: async (comment_id: number, location_id) => {
        try {
            await api.delete(`/locations/comments/${comment_id}`)
            await get().getCommentsToLocation(location_id)
            return {success: true, error: null}
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при удалении комментария!"}
        }
    }
}))