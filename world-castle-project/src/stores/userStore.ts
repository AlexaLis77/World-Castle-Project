import { create } from "zustand"
import type { TourOperatorRead, TourOperatorUpdate, UserRead } from "../types/user"
import { api } from "../API/ax"
import { AxiosError } from "axios"

export interface UserResult {
    success: boolean,
    error: string | null
}

interface UserStore {
    users: UserRead[],

    getUsers: () => Promise<UserResult>,
    getUserByID: (user_id: number) => Promise<UserRead | UserResult>,
    getTourOperatorInfo: (user_id: number) => Promise<TourOperatorRead | UserResult>,
    updateTourOperatorInfo: (new_info: TourOperatorUpdate, user_id: number) => Promise<UserResult>
}

export const useUserStore = create<UserStore>((set, get) => ({
    users: [],

    getUsers: async () => {
        try {
            const resp = await api.get("/users")
            set({ users: resp.data })
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось загрузить пользователей!"}
        }
    },

    getUserByID: async (user_id: number) => {
        try {
            const resp = await api.get(`/users/${user_id}`)
            return resp.data
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось загрузить пользователя!"}
        }
    },

    getTourOperatorInfo: async (user_id: number) => {
        try {
            const resp = await api.get(`/users/tour-operator/${user_id}`)
            return resp.data
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось получить данные туроператора!"}
        }
    },

    updateTourOperatorInfo: async (new_info: TourOperatorUpdate, user_id: number) => {
        try {
            await api.put(`/users/tour-operator/update`, new_info)
            get().getTourOperatorInfo(user_id)
            return {success: true, error: ""}
        } catch(err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось обновить информацию!"}
        }
    }
}))