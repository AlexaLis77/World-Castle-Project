import { create } from "zustand";
import { api } from "../API/ax";
import { AxiosError } from "axios";
import type { UserCreate, UserLogin, UserLoginResponse } from "../types/user";

export interface RegistrationResult {
    success: boolean,
    error: string | null
}

interface AuthState {
    current_user: UserLoginResponse | null,

    register: (data: UserCreate) => Promise<RegistrationResult>,
    login: (data: UserLogin) => Promise<RegistrationResult>,
    getAccessToken: () => string | null,
    setAccessToken: (token: string | null) => void,
    logout: () => Promise<void>,
    addPhoto: (file: File) => Promise<RegistrationResult>,
    checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
    current_user: null,

    register: async (data: UserCreate) => {
        try {
            await api.post("/users/register", data)
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return { success: false, error: `Ошибка при регистрации!` }
        }
    },

    login: async (data: UserLogin) => {
        try {
            const resp = await api.post<UserLoginResponse>("/users/login", data)
            get().setAccessToken(resp.data.access_token)
            set({ current_user: resp.data })
            return { success: true, error: null }

        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return { success: false, error: `Не удалось выполнить вход.` }
        }
    },

    getAccessToken: () => {
        return localStorage.getItem("access_token")
    },

    setAccessToken: (token) => {
        if (token == null) {
            localStorage.removeItem("access_token")
        } else {
            localStorage.setItem("access_token", token)
        }
    },

    logout: async () => {
        localStorage.removeItem("access_token")
        set({current_user: null})
    },

    addPhoto: async (file: File) => {
        try {
            const photo_data = new FormData()
            photo_data.append('profile_image', file)
            const resp = await api.post("/users/photo", photo_data)
            set( {current_user: resp.data })
            return { success: true, error: "" }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось загрузить фото профиля!"}
        }
    },

    checkAuth: async () => {
        const token = get().getAccessToken()
        if (!token) {
            set({
                current_user: null
            })
            return
        }

        try {
            const resp = await api.get("/users/me")
            const user = resp.data.user
            user["access_token"] = resp.data.access_token
            set({current_user: user})
            get().setAccessToken(resp.data.access_token)

        } catch (err) {
            get().setAccessToken(null)
            set({current_user: null})
        }
    }
}))