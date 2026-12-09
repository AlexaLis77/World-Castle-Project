import { create } from "zustand"
import type { TravelCreate, TravelRead } from "../types/travel"
import { api } from "../API/ax"
import { AxiosError } from "axios"

export interface TravelResult {
    success: boolean,
    error: string | null
}

interface TravelStore {
    travels: TravelRead[],

    getTravels: (user_id: number) => Promise<TravelResult>,
    createTravel: (data: TravelCreate, photos: File[], user_id: number) => Promise<TravelResult>,
    deleteTravel: (travel_id: number) => Promise<TravelResult>
}

export const useTravelStore = create<TravelStore>((set, get) => ({
    travels: [],

    getTravels: async (user_id: number) => {
        try {
            const resp = await api.get(`/travels/${user_id}`)
            set({ travels: resp.data })
            return { success: true, error: null }
        } catch (err)  {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Ошибка при загрузке путешествий!"}
        }
    },

    createTravel: async (data: TravelCreate, photos: File[], user_id: number) => {
        try {
            const travel_data = new FormData()
            travel_data.append('travel_data', JSON.stringify(data))

            if (photos) {
                photos.forEach((photo) => {
                    travel_data.append('photos', photo)
                })
            }
            await api.post(`/travels/create`, travel_data)
            await get().getTravels(user_id)
            return {success: true, error: null}
        } catch (err)  {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось создать путешествие!"}
        }
    },

    deleteTravel: async (travel_id: number) => {
        try {
            await api.delete(`/travels/${travel_id}/delete`)
            set((state) => ({
                travels: state.travels.filter((travel) => travel.id != travel_id),
            }))
            return {success: true, error: null}
            
        } catch (err)  {
            if (err instanceof AxiosError) {
                const detail = err.response?.data.detail
                if (typeof detail == "string") {
                    return {success: false, error: detail}
                }
            }
            return {success: false, error: "Не удалось удалить путешествие!"}
        }
    }
}))