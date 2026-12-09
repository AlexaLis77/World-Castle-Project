import { AxiosError } from "axios";
import { api } from "../API/ax";
import { create } from "zustand";
import type { RequestCreate, RequestGetResponse } from "../types/request";

export interface RequestResult {
    success: boolean,
    error: string | null
}

interface RequestStore {
    requests: RequestGetResponse[],
    sent_requests: RequestGetResponse[],
    accepted_requests: RequestGetResponse[],

    get_available_requests: () => Promise<RequestResult>,
    get_sent_requests: () => Promise<RequestResult>,
    get_accepted_requests: () => Promise<RequestResult>,
    create_request: (request_data: RequestCreate, user_id: number, tour_operator_id?: number) => Promise<RequestResult>,
    accept_request: (request_id: number) => Promise<RequestResult>,
    cancel_request: (request_id: number) => Promise<RequestResult>,
    complete_request: (request_id: number) => Promise<RequestResult>
}

export const useRequestStore = create<RequestStore>((set, get) => ({
    requests: [],
    sent_requests: [],
    accepted_requests: [],

    get_available_requests: async () => {
        try {
            const resp = await api.get("/requests/available")
            set({ requests: resp.data })
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось загрузить заявки!"}
        }
    },

    get_sent_requests: async () => {
        try {
            const resp = await api.get(`/requests/sent`)
            set({ sent_requests: resp.data })
            return { success: true, error: null }
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось загрузить заявки!"}
        }
    },

    get_accepted_requests: async () => {
        try {
            const resp = await api.get(`/requests/accepted`)
            set({ accepted_requests: resp.data })
            return {success: true, error: null}
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось загрузить заявки!"}
        }
    },

    create_request: async (request_data: RequestCreate) => {
        try {
            await api.post(`/requests/create`, request_data)
            await get().get_sent_requests()
            await get().get_available_requests()
            return {success: true, error: null}
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при создании заявки!"}
        }
    },

    accept_request: async (request_id: number) => {
        try {
            await api.put(`/requests/${request_id}/accept`)
            await get().get_accepted_requests()
            await get().get_available_requests()
            return {success: true, error: null}
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось принять заявку!"}
        }
    },

    cancel_request: async (request_id: number) => {
        try {
            await api.put(`/requests/${request_id}/cancel`)
            await get().get_accepted_requests()
            await get().get_sent_requests()
            return {success: true, error: null}
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось отменить заявку!"}
        }
    },

    complete_request: async (request_id: number) => {
        try {
            await api.put(`/requests/${request_id}/complete`)
            await get().get_accepted_requests()
            await get().get_sent_requests()
            return {success: true, error: null}
        } catch (err) {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось закрыть заявку!"}
        }
    }
}))